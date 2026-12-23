import { useEffect, useMemo, useRef, useState } from 'react'
import { RitualOverlay } from './components/RitualOverlay'
import { SidebarNav } from './components/SidebarNav'
import { TaskDescriptionPanel } from './components/TaskDescriptionPanel'
import { TaskForm } from './components/TaskForm'
import { TaskList } from './components/TaskList'
import { UndoToast } from './components/UndoToast'
import { filterTasksByLocation } from './lib/filters'
import { formatLocalCalendarDate, needsRitualForToday } from './lib/rituals/calendar'
import { runRitualOnOpen } from './lib/rituals/runOnOpen'
import { downloadBackup, parseBackupFileText } from './lib/backup'
import { loadAppState, saveAppState, type AppPersistedState } from './lib/storage'
import {
  createTask,
  deleteTask,
  toggleTaskStatus,
  updateTaskDescriptionDoc,
  updateTaskLocation,
  updateTaskTitle,
} from './lib/tasks'
import { flatLocation, taskMatchesLocation, type TaskListLocation } from './types/location'
import type { DayRitualState } from './types/dayRitual'
import type { RitualMeta } from './types/ritual'
import type { DaySubfolder, WeekSubfolder } from './types/subfolder'
import type { JSONContent } from '@tiptap/core'
import type { Task } from './types/task'

const UNDO_MS = 8_000

interface PendingUndo {
  task: Task
  index: number
}

function App() {
  const initialState = useMemo(() => loadAppState(), [])
  const [tasks, setTasks] = useState<Task[]>(() => initialState.tasks)
  const [daySubfolders, setDaySubfolders] = useState<DaySubfolder[]>(
    () => initialState.daySubfolders,
  )
  const [weekSubfolders, setWeekSubfolders] = useState<WeekSubfolder[]>(
    () => initialState.weekSubfolders,
  )
  const [dayRitualState, setDayRitualState] = useState<DayRitualState>(
    () => initialState.dayRitualState,
  )
  const [ritualMeta, setRitualMeta] = useState<RitualMeta>(() => initialState.ritualMeta)
  const [location, setLocation] = useState<TaskListLocation>(() =>
    flatLocation('inbox'),
  )
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null)
  const [pendingUndo, setPendingUndo] = useState<PendingUndo | null>(null)
  const [ritualActive, setRitualActive] = useState(false)
  const [ritualMessage, setRitualMessage] = useState('Перенос задач')
  const undoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const tasksInLocation = useMemo(
    () => filterTasksByLocation(tasks, location),
    [tasks, location],
  )

  const selectedTask = useMemo(() => {
    if (selectedTaskId === null) {
      return null
    }
    const task = tasks.find((item) => item.id === selectedTaskId)
    if (!task || !taskMatchesLocation(task, location)) {
      return null
    }
    return task
  }, [tasks, selectedTaskId, location])

  const emptyMessage = 'Пока нет задач — добавьте первую'

  useEffect(() => {
    saveAppState({ tasks, daySubfolders, weekSubfolders, ritualMeta, dayRitualState })
  }, [tasks, daySubfolders, weekSubfolders, ritualMeta, dayRitualState])

  useEffect(() => {
    let disposed = false
    async function startRitual() {
      const workspaceAtStart = {
        tasks: initialState.tasks,
        daySubfolders: initialState.daySubfolders,
        weekSubfolders: initialState.weekSubfolders,
        dayRitualState: initialState.dayRitualState,
        ritualMeta: initialState.ritualMeta,
      }
      const today = formatLocalCalendarDate(new Date())
      if (
        !needsRitualForToday(
          today,
          workspaceAtStart.ritualMeta.lastCompletedCalendarDate,
        )
      ) {
        return
      }

      if (!disposed) {
        setRitualActive(true)
        setRitualMessage('Перенос задач')
      }

      try {
        const result = await runRitualOnOpen({
          state: workspaceAtStart,
          stepDelayMs: 0,
          onStepStart: (message) => {
            if (!disposed) {
              setRitualMessage(message)
            }
          },
        })
        if (!disposed && result.completed) {
          setTasks(result.state.tasks)
          setDaySubfolders(result.state.daySubfolders)
          setDayRitualState(result.state.dayRitualState)
          setWeekSubfolders(result.state.weekSubfolders)
          setRitualMeta(result.state.ritualMeta)
        }
      } catch {
        // Флаг дня не меняем — повтор при следующем открытии.
      } finally {
        if (!disposed) {
          setRitualActive(false)
        }
      }
    }

    void startRitual()

    return () => {
      disposed = true
      setRitualActive(false)
    }
  }, [initialState])

  useEffect(() => {
    if (selectedTaskId === null) {
      return
    }
    const task = tasks.find((item) => item.id === selectedTaskId)
    if (!task || !taskMatchesLocation(task, location)) {
      setSelectedTaskId(null)
    }
  }, [tasks, selectedTaskId, location])

  useEffect(() => {
    return () => {
      if (undoTimerRef.current !== null) {
        clearTimeout(undoTimerRef.current)
      }
    }
  }, [])

  function clearUndoTimer() {
    if (undoTimerRef.current !== null) {
      clearTimeout(undoTimerRef.current)
      undoTimerRef.current = null
    }
  }

  function scheduleUndo(snapshot: PendingUndo) {
    clearUndoTimer()
    setPendingUndo(snapshot)
    undoTimerRef.current = setTimeout(() => {
      setPendingUndo(null)
      undoTimerRef.current = null
    }, UNDO_MS)
  }

  function handleLocationChange(next: TaskListLocation) {
    setLocation(next)
    setSelectedTaskId(null)
  }

  function currentPersistedState(): AppPersistedState {
    return {
      tasks,
      daySubfolders,
      weekSubfolders,
      ritualMeta,
      dayRitualState,
    }
  }

  function applyImportedState(state: AppPersistedState) {
    setTasks(state.tasks)
    setDaySubfolders(state.daySubfolders)
    setWeekSubfolders(state.weekSubfolders)
    setRitualMeta(state.ritualMeta)
    setDayRitualState(state.dayRitualState)
    setLocation(flatLocation('inbox'))
    setSelectedTaskId(null)
    setPendingUndo(null)
    clearUndoTimer()
    saveAppState(state)
  }

  function handleExportBackup() {
    downloadBackup(currentPersistedState())
  }

  async function handleImportBackupFile(file: File) {
    let text: string
    try {
      text = await file.text()
    } catch {
      window.alert('Не удалось прочитать файл.')
      return
    }

    const preview = parseBackupFileText(text)
    if (!preview.ok) {
      window.alert(preview.error)
      return
    }

    const confirmed = window.confirm(
      'Текущие данные в браузере будут заменены содержимым файла. Продолжить?',
    )
    if (!confirmed) {
      return
    }

    applyImportedState(preview.state)
  }

  function handleAdd(title: string) {
    const task = createTask(title, location)
    if (!task) {
      return
    }
    setTasks((current) => [task, ...current])
    setSelectedTaskId(task.id)
  }

  function handleToggle(id: string) {
    setTasks((current) => toggleTaskStatus(current, id))
  }

  function handleUpdateTitle(id: string, title: string) {
    setTasks((current) => updateTaskTitle(current, id, title))
  }

  function handleUpdateDescriptionDoc(
    id: string,
    descriptionDoc: JSONContent,
    plainText: string,
  ) {
    setTasks((current) => updateTaskDescriptionDoc(current, id, descriptionDoc, plainText))
  }

  function handleTaskDrop(taskId: string, target: TaskListLocation) {
    setTasks((current) => updateTaskLocation(current, taskId, target))
    if (selectedTaskId === taskId) {
      setSelectedTaskId(null)
    }
  }

  function handleDelete(id: string) {
    const index = tasks.findIndex((task) => task.id === id)
    if (index === -1) {
      return
    }
    const task = tasks[index]
    scheduleUndo({ task, index })
    if (selectedTaskId === id) {
      setSelectedTaskId(null)
    }
    setTasks((current) => deleteTask(current, id))
  }

  function handleUndoDelete() {
    if (!pendingUndo) {
      return
    }
    const { task, index } = pendingUndo
    clearUndoTimer()
    setPendingUndo(null)
    setTasks((current) => {
      if (current.some((item) => item.id === task.id)) {
        return current
      }
      const next = [...current]
      const insertAt = Math.min(index, next.length)
      next.splice(insertAt, 0, task)
      return next
    })
    setSelectedTaskId(task.id)
  }

  return (
    <>
      <div
        className={`layout${ritualActive ? ' layout--ritual-blocked' : ''}`}
        inert={ritualActive}
      >
        <aside className="layout__side layout__side--left" aria-label="Левая панель">
          <SidebarNav
            location={location}
            daySubfolders={daySubfolders}
            weekSubfolders={weekSubfolders}
            onLocationChange={handleLocationChange}
            onTaskDrop={handleTaskDrop}
          />
        </aside>

        <div className="layout__workspace">
          <section className="layout__center" aria-label="Список задач">
            <div className="app">
              <TaskForm onAdd={handleAdd} />
              <TaskList
                tasks={tasksInLocation}
                selectedTaskId={selectedTaskId}
                emptyMessage={emptyMessage}
                onSelect={setSelectedTaskId}
                onToggle={handleToggle}
                onUpdateTitle={handleUpdateTitle}
                onDelete={handleDelete}
              />
            </div>
          </section>

          <aside className="layout__right" aria-label="Правая панель">
            <TaskDescriptionPanel
              task={selectedTask}
              onDescriptionDocChange={handleUpdateDescriptionDoc}
              onExportBackup={handleExportBackup}
              onImportBackupFile={handleImportBackupFile}
            />
          </aside>
        </div>

        {pendingUndo !== null && (
          <UndoToast message="Задача удалена" onUndo={handleUndoDelete} />
        )}
      </div>

      {ritualActive && <RitualOverlay message={ritualMessage} />}
    </>
  )
}

export default App
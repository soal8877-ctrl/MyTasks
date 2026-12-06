import { useEffect, useMemo, useRef, useState } from 'react'
import { SidebarNav } from './components/SidebarNav'
import { TaskDescriptionPanel } from './components/TaskDescriptionPanel'
import { TaskForm } from './components/TaskForm'
import { TaskList } from './components/TaskList'
import { UndoToast } from './components/UndoToast'
import { filterTasksBySection } from './lib/filters'
import { loadTasks, saveTasks } from './lib/storage'
import {
  createTask,
  deleteTask,
  toggleTaskStatus,
  updateTaskDescription,
  updateTaskSection,
  updateTaskTitle,
} from './lib/tasks'
import type { TaskSection } from './types/section'
import type { Task } from './types/task'
const UNDO_MS = 8_000

interface PendingUndo {
  task: Task
  index: number
}

function App() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks())
  const [section, setSection] = useState<TaskSection>('inbox')
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null)
  const [pendingUndo, setPendingUndo] = useState<PendingUndo | null>(null)
  const undoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const tasksInSection = useMemo(
    () => filterTasksBySection(tasks, section),
    [tasks, section],
  )

  const selectedTask = useMemo(() => {
    if (selectedTaskId === null) {
      return null
    }
    const task = tasks.find((item) => item.id === selectedTaskId)
    if (!task || task.section !== section) {
      return null
    }
    return task
  }, [tasks, selectedTaskId, section])

  const emptyMessage = 'Пока нет задач — добавьте первую'

  useEffect(() => {
    saveTasks(tasks)
  }, [tasks])

  useEffect(() => {
    if (selectedTaskId === null) {
      return
    }
    const task = tasks.find((item) => item.id === selectedTaskId)
    if (!task || task.section !== section) {
      setSelectedTaskId(null)
    }
  }, [tasks, selectedTaskId, section])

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

  function handleSectionChange(nextSection: TaskSection) {
    setSection(nextSection)
    setSelectedTaskId(null)
  }

  function handleAdd(title: string) {
    const task = createTask(title, section)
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

  function handleUpdateDescription(id: string, description: string) {
    setTasks((current) => updateTaskDescription(current, id, description))
  }

  function handleTaskDrop(taskId: string, targetSection: TaskSection) {
    setTasks((current) => updateTaskSection(current, taskId, targetSection))
    setSection(targetSection)
    setSelectedTaskId(taskId)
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
    <div className="layout">
      <aside className="layout__side layout__side--left" aria-label="Левая панель">
        <SidebarNav
          section={section}
          onSectionChange={handleSectionChange}
          onTaskDrop={handleTaskDrop}
        />
      </aside>

      <div className="layout__workspace">
        <section className="layout__center" aria-label="Список задач">
          <div className="app">
            <TaskForm onAdd={handleAdd} />
            <TaskList
              tasks={tasksInSection}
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
            onDescriptionChange={handleUpdateDescription}
          />
        </aside>
      </div>

      {pendingUndo !== null && (
        <UndoToast message="Задача удалена" onUndo={handleUndoDelete} />
      )}
    </div>
  )
}

export default App
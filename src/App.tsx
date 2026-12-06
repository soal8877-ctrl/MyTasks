import { useEffect, useMemo, useRef, useState } from 'react'
import { FilterBar } from './components/FilterBar'
import { TaskForm } from './components/TaskForm'
import { TaskList } from './components/TaskList'
import { UndoToast } from './components/UndoToast'
import { countTasks, filterTasks } from './lib/filters'
import { loadTasks, saveTasks } from './lib/storage'
import {
  createTask,
  deleteTask,
  toggleTaskStatus,
  updateTaskTitle,
} from './lib/tasks'
import type { TaskFilter } from './types/filter'
import type { Task } from './types/task'
import './App.css'

const UNDO_MS = 8_000

interface PendingUndo {
  task: Task
  index: number
}

function App() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks())
  const [filter, setFilter] = useState<TaskFilter>('all')
  const [pendingUndo, setPendingUndo] = useState<PendingUndo | null>(null)
  const undoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const { active: activeCount, done: doneCount } = useMemo(
    () => countTasks(tasks),
    [tasks],
  )

  const visibleTasks = useMemo(() => filterTasks(tasks, filter), [tasks, filter])

  const emptyMessage =
    tasks.length === 0
      ? 'Пока нет задач — добавьте первую'
      : 'Нет задач для выбранного фильтра'

  useEffect(() => {
    saveTasks(tasks)
  }, [tasks])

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

  function handleAdd(title: string) {
    const task = createTask(title)
    if (!task) {
      return
    }
    setTasks((current) => [task, ...current])
  }

  function handleToggle(id: string) {
    setTasks((current) => toggleTaskStatus(current, id))
  }

  function handleUpdateTitle(id: string, title: string) {
    setTasks((current) => updateTaskTitle(current, id, title))
  }

  function handleDelete(id: string) {
    const index = tasks.findIndex((task) => task.id === id)
    if (index === -1) {
      return
    }
    const task = tasks[index]
    scheduleUndo({ task, index })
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
  }

  return (
    <div className="app">
      <header className="app__header">
        <h1>MyTasks</h1>
        <p className="app__tagline">Менеджер задач</p>
      </header>

      <main className="app__main">
        <TaskForm onAdd={handleAdd} />
        <FilterBar
          filter={filter}
          activeCount={activeCount}
          doneCount={doneCount}
          onFilterChange={setFilter}
        />
        <TaskList
          tasks={visibleTasks}
          emptyMessage={emptyMessage}
          onToggle={handleToggle}
          onUpdateTitle={handleUpdateTitle}
          onDelete={handleDelete}
        />
      </main>

      {pendingUndo !== null && (
        <UndoToast message="Задача удалена" onUndo={handleUndoDelete} />
      )}
    </div>
  )
}

export default App
import type { TaskSection } from '../types/section'
import type { Task, TaskStatus } from '../types/task'

function nowIso(): string {
  return new Date().toISOString()
}

export function createTask(title: string, section: TaskSection = 'inbox'): Task | null {
  const trimmed = title.trim()
  if (!trimmed) {
    return null
  }

  const timestamp = nowIso()
  return {
    id: crypto.randomUUID(),
    title: trimmed,
    description: '',
    section,
    status: 'active',
    createdAt: timestamp,
    updatedAt: timestamp,
  }
}

export function updateTaskTitle(tasks: Task[], id: string, title: string): Task[] {
  const trimmed = title.trim()
  if (!trimmed) {
    return tasks
  }

  return tasks.map((task) =>
    task.id === id ? { ...task, title: trimmed, updatedAt: nowIso() } : task,
  )
}

export function toggleTaskStatus(tasks: Task[], id: string): Task[] {
  return tasks.map((task) => {
    if (task.id !== id) {
      return task
    }

    const nextStatus: TaskStatus = task.status === 'active' ? 'done' : 'active'
    return { ...task, status: nextStatus, updatedAt: nowIso() }
  })
}

export function updateTaskDescription(
  tasks: Task[],
  id: string,
  description: string,
): Task[] {
  return tasks.map((task) =>
    task.id === id ? { ...task, description, updatedAt: nowIso() } : task,
  )
}

export function updateTaskSection(
  tasks: Task[],
  id: string,
  section: TaskSection,
): Task[] {
  let changed = false
  const next = tasks.map((task) => {
    if (task.id !== id || task.section === section) {
      return task
    }
    changed = true
    return { ...task, section, updatedAt: nowIso() }
  })
  return changed ? next : tasks
}

export function deleteTask(tasks: Task[], id: string): Task[] {
  return tasks.filter((task) => task.id !== id)
}
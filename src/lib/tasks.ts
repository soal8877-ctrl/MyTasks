import type { TaskListLocation } from '../types/location'
import { sectionsWithSubfolders } from '../types/section'
import { DAY_SUBFOLDER_TOMORROW_ID } from '../types/subfolder'
import type { JSONContent } from '@tiptap/core'
import {
  emptyDescriptionDocForNewTask,
  plainTextFromDescriptionDoc,
} from './descriptionDoc'
import type { Task, TaskStatus } from '../types/task'

function nowIso(): string {
  return new Date().toISOString()
}

function normalizeSubfolderForSection(
  section: TaskListLocation['section'],
  subfolderId: string | null,
): string | null {
  if (!sectionsWithSubfolders(section)) {
    return null
  }
  return subfolderId
}

export function createTask(
  title: string,
  location: TaskListLocation = { section: 'inbox', subfolderId: null },
): Task | null {
  const trimmed = title.trim()
  if (!trimmed) {
    return null
  }

  const timestamp = nowIso()
  let subfolderId = normalizeSubfolderForSection(location.section, location.subfolderId)
  if (location.section === 'laterDay' && subfolderId === null) {
    subfolderId = DAY_SUBFOLDER_TOMORROW_ID
  }

  return {
    id: crypto.randomUUID(),
    title: trimmed,
    description: '',
    descriptionDoc: emptyDescriptionDocForNewTask(),
    section: location.section,
    subfolderId,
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

export function updateTaskDescriptionDoc(
  tasks: Task[],
  id: string,
  descriptionDoc: JSONContent,
  plainText?: string,
): Task[] {
  const description = plainText ?? plainTextFromDescriptionDoc(descriptionDoc)
  return tasks.map((task) =>
    task.id === id
      ? { ...task, descriptionDoc, description, updatedAt: nowIso() }
      : task,
  )
}

export function updateTaskLocation(
  tasks: Task[],
  id: string,
  location: TaskListLocation,
): Task[] {
  const subfolderId = normalizeSubfolderForSection(location.section, location.subfolderId)
  const resolved: TaskListLocation = {
    section: location.section,
    subfolderId:
      location.section === 'laterDay' && subfolderId === null
        ? DAY_SUBFOLDER_TOMORROW_ID
        : subfolderId,
  }

  let changed = false
  const next = tasks.map((task) => {
    if (task.id !== id) {
      return task
    }
    if (
      task.section === resolved.section &&
      (task.subfolderId ?? null) === (resolved.subfolderId ?? null)
    ) {
      return task
    }
    changed = true
    return {
      ...task,
      section: resolved.section,
      subfolderId: resolved.subfolderId,
      updatedAt: nowIso(),
    }
  })
  return changed ? next : tasks
}

/** @deprecated используйте updateTaskLocation */
export function updateTaskSection(
  tasks: Task[],
  id: string,
  section: TaskListLocation['section'],
): Task[] {
  return updateTaskLocation(tasks, id, { section, subfolderId: null })
}

export function deleteTask(tasks: Task[], id: string): Task[] {
  return tasks.filter((task) => task.id !== id)
}
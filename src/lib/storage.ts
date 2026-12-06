import { isTaskSection } from '../types/section'
import { SCHEMA_VERSION, type Task } from '../types/task'

export const STORAGE_KEY = 'mytasks:data'

interface PersistedPayload {
  schemaVersion: number
  tasks: Task[]
}

function toTask(record: Record<string, unknown>): Task | null {
  if (
    typeof record.id !== 'string' ||
    typeof record.title !== 'string' ||
    (record.status !== 'active' && record.status !== 'done') ||
    typeof record.createdAt !== 'string' ||
    typeof record.updatedAt !== 'string'
  ) {
    return null
  }

  return {
    id: record.id,
    title: record.title,
    description: typeof record.description === 'string' ? record.description : '',
    section: isTaskSection(record.section) ? record.section : 'inbox',
    status: record.status,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  }
}

function parseTasks(raw: unknown): Task[] {
  if (!Array.isArray(raw)) {
    return []
  }

  const tasks: Task[] = []
  for (const item of raw) {
    if (typeof item !== 'object' || item === null) {
      continue
    }
    const task = toTask(item as Record<string, unknown>)
    if (task) {
      tasks.push(task)
    }
  }
  return tasks
}

function migratePayload(parsed: unknown): PersistedPayload | null {
  if (typeof parsed !== 'object' || parsed === null) {
    return null
  }

  const record = parsed as Record<string, unknown>

  if (
    (record.schemaVersion === SCHEMA_VERSION || record.schemaVersion === 1) &&
    Array.isArray(record.tasks)
  ) {
    return { schemaVersion: SCHEMA_VERSION, tasks: parseTasks(record.tasks) }
  }

  if (Array.isArray(parsed)) {
    return { schemaVersion: SCHEMA_VERSION, tasks: parseTasks(parsed) }
  }

  const version = record.schemaVersion
  if (typeof version === 'number' && version > SCHEMA_VERSION) {
    return null
  }

  if (Array.isArray(record.tasks)) {
    return { schemaVersion: SCHEMA_VERSION, tasks: parseTasks(record.tasks) }
  }

  return null
}

export function loadTasks(): Task[] {
  if (typeof localStorage === 'undefined') {
    return []
  }

  const raw = localStorage.getItem(STORAGE_KEY)
  if (raw === null) {
    return []
  }

  try {
    const parsed: unknown = JSON.parse(raw)
    const payload = migratePayload(parsed)
    return payload?.tasks ?? []
  } catch {
    return []
  }
}

export function saveTasks(tasks: Task[]): void {
  if (typeof localStorage === 'undefined') {
    return
  }

  const payload: PersistedPayload = {
    schemaVersion: SCHEMA_VERSION,
    tasks,
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
}
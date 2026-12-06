import { SCHEMA_VERSION, type Task } from '../types/task'

export const STORAGE_KEY = 'mytasks:data'

interface PersistedPayload {
  schemaVersion: number
  tasks: Task[]
}

function isTask(value: unknown): value is Task {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const record = value as Record<string, unknown>
  return (
    typeof record.id === 'string' &&
    typeof record.title === 'string' &&
    (record.status === 'active' || record.status === 'done') &&
    typeof record.createdAt === 'string' &&
    typeof record.updatedAt === 'string'
  )
}

function parseTasks(raw: unknown): Task[] {
  if (!Array.isArray(raw)) {
    return []
  }
  return raw.filter(isTask)
}

function migratePayload(parsed: unknown): PersistedPayload | null {
  if (typeof parsed !== 'object' || parsed === null) {
    return null
  }

  const record = parsed as Record<string, unknown>

  if (record.schemaVersion === SCHEMA_VERSION && Array.isArray(record.tasks)) {
    return { schemaVersion: SCHEMA_VERSION, tasks: parseTasks(record.tasks) }
  }

  if (Array.isArray(parsed)) {
    return { schemaVersion: SCHEMA_VERSION, tasks: parseTasks(parsed) }
  }

  if (record.schemaVersion !== undefined && record.schemaVersion !== SCHEMA_VERSION) {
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
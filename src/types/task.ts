export type TaskStatus = 'active' | 'done'

export interface Task {
  id: string
  title: string
  status: TaskStatus
  createdAt: string
  updatedAt: string
}

export const SCHEMA_VERSION = 1
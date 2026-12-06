import type { TaskSection } from './section'

export type TaskStatus = 'active' | 'done'

export interface Task {
  id: string
  title: string
  description: string
  section: TaskSection
  status: TaskStatus
  createdAt: string
  updatedAt: string
}

export const SCHEMA_VERSION = 2
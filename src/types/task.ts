import type { TaskSection } from './section'

export type TaskStatus = 'active' | 'done'

export interface Task {
  id: string
  title: string
  description: string
  section: TaskSection
  /** Заполняется для «Позже(день)» и «Позже(неделя)»; иначе null. */
  subfolderId: string | null
  status: TaskStatus
  createdAt: string
  updatedAt: string
}

export const SCHEMA_VERSION = 3
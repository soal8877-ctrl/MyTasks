import type { JSONContent } from '@tiptap/core'
import type { TaskSection } from './section'

export type TaskStatus = 'active' | 'done'

export interface Task {
  id: string
  title: string
  /** Плоский текст документа (поиск, совместимость). */
  description: string
  /** Единый документ описания: абзацы и спойлеры (TipTap JSON). */
  descriptionDoc: JSONContent
  section: TaskSection
  /** Заполняется для «Позже(день)» и «Позже(неделя)»; иначе null. */
  subfolderId: string | null
  status: TaskStatus
  createdAt: string
  updatedAt: string
}

export const SCHEMA_VERSION = 6
export type TaskSection = 'inbox' | 'active' | 'tomorrow' | 'later'

export const TASK_SECTIONS: { id: TaskSection; label: string }[] = [
  { id: 'inbox', label: 'Входящие' },
  { id: 'active', label: 'Актив' },
  { id: 'tomorrow', label: 'Завтра' },
  { id: 'later', label: 'Позже' },
]

export function isTaskSection(value: unknown): value is TaskSection {
  return (
    value === 'inbox' ||
    value === 'active' ||
    value === 'tomorrow' ||
    value === 'later'
  )
}
export const TASK_SECTION_IDS = [
  'inbox',
  'active',
  'laterTomorrow',
  'laterWeek',
  'laterMonth',
  'laterYear',
] as const

export type TaskSection = (typeof TASK_SECTION_IDS)[number]

export const TASK_SECTIONS: { id: TaskSection; label: string }[] = [
  { id: 'inbox', label: 'Входящие' },
  { id: 'active', label: 'Актив' },
  { id: 'laterTomorrow', label: 'Позже(завтра)' },
  { id: 'laterWeek', label: 'Позже(неделя)' },
  { id: 'laterMonth', label: 'Позже(месяц)' },
  { id: 'laterYear', label: 'Позже(год)' },
]

export function isTaskSection(value: unknown): value is TaskSection {
  return (
    typeof value === 'string' &&
    (TASK_SECTION_IDS as readonly string[]).includes(value)
  )
}

/** Устаревшие id разделов после удаления «Завтра» / «Позже» */
export function normalizeTaskSection(value: unknown): TaskSection {
  if (value === 'tomorrow') {
    return 'laterTomorrow'
  }
  if (value === 'later') {
    return 'laterWeek'
  }
  if (isTaskSection(value)) {
    return value
  }
  return 'inbox'
}
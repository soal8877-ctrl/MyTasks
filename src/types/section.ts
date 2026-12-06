export const TASK_SECTION_IDS = [
  'inbox',
  'active',
  'laterTomorrow',
  'laterWeek',
  'laterMonth',
  'laterYear',
] as const

export type TaskSection = (typeof TASK_SECTION_IDS)[number]

const SECTION_LABELS: Record<TaskSection, string> = {
  inbox: 'Входящие',
  active: 'Актив',
  laterTomorrow: 'Позже(завтра)',
  laterWeek: 'Позже(неделя)',
  laterMonth: 'Позже(месяц)',
  laterYear: 'Позже(год)',
}

export function getSectionLabel(id: TaskSection): string {
  return SECTION_LABELS[id]
}

export const TASK_SECTIONS: { id: TaskSection; label: string }[] =
  TASK_SECTION_IDS.map((id) => ({
    id,
    label: SECTION_LABELS[id],
  }))

export const LATER_DAY_GROUP_ID = 'laterDay' as const

export type SidebarNavItem =
  | { type: 'section'; section: TaskSection }
  | {
      type: 'group'
      id: typeof LATER_DAY_GROUP_ID
      label: string
      children: TaskSection[]
    }

/** Порядок и вложенность пунктов левой панели (листья — id задач в storage). */
export const SIDEBAR_NAV_ITEMS: SidebarNavItem[] = [
  { type: 'section', section: 'inbox' },
  { type: 'section', section: 'active' },
  {
    type: 'group',
    id: LATER_DAY_GROUP_ID,
    label: 'Позже(день)',
    children: ['laterTomorrow'],
  },
  { type: 'section', section: 'laterWeek' },
  { type: 'section', section: 'laterMonth' },
  { type: 'section', section: 'laterYear' },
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

export function laterDayGroupContains(section: TaskSection): boolean {
  return section === 'laterTomorrow'
}
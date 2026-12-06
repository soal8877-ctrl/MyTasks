export const TASK_SECTION_IDS = [
  'inbox',
  'active',
  'today',
  'laterDay',
  'laterWeek',
  'laterMonth',
  'laterYear',
] as const

export type TaskSection = (typeof TASK_SECTION_IDS)[number]

const SECTION_LABELS: Record<TaskSection, string> = {
  inbox: 'Входящие',
  active: 'Актив',
  today: 'Сегодня',
  laterDay: 'Позже(день)',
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
export const LATER_WEEK_GROUP_ID = 'laterWeek' as const

export type SidebarNavItem =
  | { type: 'section'; section: TaskSection }
  | {
      type: 'group'
      id: typeof LATER_DAY_GROUP_ID | typeof LATER_WEEK_GROUP_ID
      label: string
      section: 'laterDay' | 'laterWeek'
    }

/** Порядок левой панели: группа «день» рендерится из каталога подпапок. */
export const SIDEBAR_NAV_ITEMS: SidebarNavItem[] = [
  { type: 'section', section: 'inbox' },
  { type: 'section', section: 'active' },
  { type: 'section', section: 'today' },
  {
    type: 'group',
    id: LATER_DAY_GROUP_ID,
    label: 'Позже(день)',
    section: 'laterDay',
  },
  {
    type: 'group',
    id: LATER_WEEK_GROUP_ID,
    label: 'Позже(неделя)',
    section: 'laterWeek',
  },
  { type: 'section', section: 'laterMonth' },
  { type: 'section', section: 'laterYear' },
]

export function isTaskSection(value: unknown): value is TaskSection {
  return (
    typeof value === 'string' &&
    (TASK_SECTION_IDS as readonly string[]).includes(value)
  )
}

export function sectionsWithSubfolders(section: TaskSection): boolean {
  return section === 'laterDay' || section === 'laterWeek'
}

/** Устаревшие id разделов (v2 и ранее). */
export function normalizeTaskSection(value: unknown): TaskSection {
  if (value === 'tomorrow' || value === 'laterTomorrow') {
    return 'laterDay'
  }
  if (value === 'later') {
    return 'laterWeek'
  }
  if (isTaskSection(value)) {
    return value
  }
  return 'inbox'
}

export function laterDayGroupActive(
  section: TaskSection,
  subfolderId: string | null,
): boolean {
  return section === 'laterDay' && subfolderId !== null
}

export function laterWeekGroupActive(
  section: TaskSection,
  subfolderId: string | null,
): boolean {
  return section === 'laterWeek' && subfolderId !== null
}
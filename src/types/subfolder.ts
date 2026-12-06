/** Вечная подпапка «Позже(завтра)» внутри «Позже(день)». */
export const DAY_SUBFOLDER_TOMORROW_ID = 'laterTomorrow' as const

export type DaySubfolderId = typeof DAY_SUBFOLDER_TOMORROW_ID | string

export interface DaySubfolder {
  id: DaySubfolderId
  label: string
  /** Не удаляется ритуалами (только «завтра» на этапе 5). */
  eternal?: boolean
}

export interface WeekSubfolder {
  id: string
  label: string
}

export const DEFAULT_DAY_SUBFOLDERS: DaySubfolder[] = [
  {
    id: DAY_SUBFOLDER_TOMORROW_ID,
    label: 'Позже(завтра)',
    eternal: true,
  },
]
import type { DaySubfolder } from '../../types/subfolder'
import { DAY_SUBFOLDER_TOMORROW_ID } from '../../types/subfolder'

export const DAY_WED_ID = 'dayWed'
export const DAY_THU_ID = 'dayThu'
export const DAY_FRI_ID = 'dayFri'
export const DAY_SAT_ID = 'daySat'
export const DAY_SUN_ID = 'daySun'

export const WEEKDAY_DAY_FOLDER_DEFS: {
  id: string
  label: string
  weekday: number
}[] = [
  { id: DAY_WED_ID, label: 'Позже(СР)', weekday: 3 },
  { id: DAY_THU_ID, label: 'Позже(ЧТ)', weekday: 4 },
  { id: DAY_FRI_ID, label: 'Позже(ПТ)', weekday: 5 },
  { id: DAY_SAT_ID, label: 'Позже(СБ)', weekday: 6 },
  { id: DAY_SUN_ID, label: 'Позже(ВС)', weekday: 0 },
]

export function tomorrowSubfolder(): DaySubfolder {
  return {
    id: DAY_SUBFOLDER_TOMORROW_ID,
    label: 'Позже(завтра)',
    eternal: true,
  }
}

export function mondayWeekdaySubfolders(): DaySubfolder[] {
  return WEEKDAY_DAY_FOLDER_DEFS.map(({ id, label }) => ({ id, label }))
}

export function buildMondayCatalog(): DaySubfolder[] {
  return [tomorrowSubfolder(), ...mondayWeekdaySubfolders()]
}

export function catalogOnlyTomorrow(): DaySubfolder[] {
  return [tomorrowSubfolder()]
}

export function getWeekdayFolderIdForRitualDay(dayOfWeek: number): string | null {
  switch (dayOfWeek) {
    case 2:
      return DAY_WED_ID
    case 3:
      return DAY_THU_ID
    case 4:
      return DAY_FRI_ID
    case 5:
      return DAY_SAT_ID
    case 6:
      return DAY_SUN_ID
    default:
      return null
  }
}

export function getFolderWeekday(folderId: string): number | null {
  const def = WEEKDAY_DAY_FOLDER_DEFS.find((item) => item.id === folderId)
  return def?.weekday ?? null
}
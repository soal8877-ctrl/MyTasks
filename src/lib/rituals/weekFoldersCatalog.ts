import type { WeekSubfolder } from '../../types/subfolder'
import {
  addDaysToCalendarDate,
  formatLocalCalendarDate,
  parseLocalCalendarDate,
} from './calendar'

const MONTH_SHORT_RU = [
  'янв',
  'фев',
  'мар',
  'апр',
  'май',
  'июн',
  'июл',
  'авг',
  'сен',
  'окт',
  'ноя',
  'дек',
] as const

/** Понедельник календарной недели (пн–вс), в которую попадает `date`. */
export function getMondayOfCalendarWeek(date: Date): Date {
  const local = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0, 0)
  const day = local.getDay()
  const offset = day === 0 ? -6 : 1 - day
  local.setDate(local.getDate() + offset)
  return local
}

export function getSundayOfCalendarWeek(monday: Date): Date {
  const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate(), 12, 0, 0, 0)
  sunday.setDate(sunday.getDate() + 6)
  return sunday
}

/** id подпапки — ISO-дата понедельника недели. */
export function weekSubfolderIdFromMonday(monday: Date): string {
  return formatLocalCalendarDate(monday)
}

export function parseWeekSubfolderMonday(id: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(id)) {
    return null
  }
  return parseLocalCalendarDate(id)
}

/** Подпись «DD – DD мес»; месяц — по воскресенью недели (`PROJECT.md` §3.1). */
export function formatWeekSubfolderLabel(monday: Date, sunday: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  const month = MONTH_SHORT_RU[sunday.getMonth()]!
  return `${pad(monday.getDate())} – ${pad(sunday.getDate())} ${month}`
}

export function weekSubfolderFromMonday(monday: Date): WeekSubfolder {
  const sunday = getSundayOfCalendarWeek(monday)
  return {
    id: weekSubfolderIdFromMonday(monday),
    label: formatWeekSubfolderLabel(monday, sunday),
  }
}

export function weekSubfolderFromMondayIso(mondayIso: string): WeekSubfolder {
  return weekSubfolderFromMonday(parseLocalCalendarDate(mondayIso))
}

/** «Текущая» неделя для вс/пн-ритуала (`PROJECT.md` §3.3–3.4). */
export function getActiveWeekFolderMondayIso(today: Date, dayOfWeek: number): string {
  if (dayOfWeek === 0) {
    return addDaysToCalendarDate(formatLocalCalendarDate(today), 1)
  }
  return formatLocalCalendarDate(getMondayOfCalendarWeek(today))
}

/** Н3: понедельничный ритуал уже должен был удалить папку. */
export function isWeekFolderOverdue(folderMondayIso: string, today: Date): boolean {
  return formatLocalCalendarDate(today) > folderMondayIso
}

/**
 * Каталог с 1-го числа: от следующей недели после недели с 1-м, обычно 4 папки
 * (`PROJECT.md` пример E).
 */
export function buildWeekFoldersForMonthFirst(firstOfMonth: Date): WeekSubfolder[] {
  const containingMonday = getMondayOfCalendarWeek(firstOfMonth)
  let cursorIso = addDaysToCalendarDate(formatLocalCalendarDate(containingMonday), 7)
  const lastDayOfMonth = new Date(
    firstOfMonth.getFullYear(),
    firstOfMonth.getMonth() + 1,
    0,
    12,
    0,
    0,
    0,
  )

  const folders: WeekSubfolder[] = []

  while (folders.length < 5) {
    const monday = parseLocalCalendarDate(cursorIso)
    const sunday = getSundayOfCalendarWeek(monday)
    folders.push(weekSubfolderFromMonday(monday))

    if (folders.length >= 4) {
      break
    }

    const monthEndReached = sunday.getTime() >= lastDayOfMonth.getTime()
    if (folders.length >= 3 && monthEndReached) {
      if (folders.length < 4) {
        const spillMonday = parseLocalCalendarDate(addDaysToCalendarDate(cursorIso, 7))
        folders.push(weekSubfolderFromMonday(spillMonday))
      }
      break
    }

    cursorIso = addDaysToCalendarDate(cursorIso, 7)
  }

  return folders
}
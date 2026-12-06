import type { DayRitualState } from '../../types/dayRitual'
import { EMPTY_DAY_RITUAL_STATE } from '../../types/dayRitual'
import type { DaySubfolder } from '../../types/subfolder'
import { DAY_SUBFOLDER_TOMORROW_ID } from '../../types/subfolder'
import type { Task } from '../../types/task'
import {
  addDaysToCalendarDate,
  formatLocalCalendarDate,
  parseLocalCalendarDate,
} from './calendar'
import {
  buildMondayCatalog,
  catalogOnlyTomorrow,
  getWeekdayFolderIdForRitualDay,
  tomorrowSubfolder,
  WEEKDAY_DAY_FOLDER_DEFS,
} from './dayFoldersCatalog'

export interface DayRitualInput {
  tasks: Task[]
  daySubfolders: DaySubfolder[]
  dayRitualState: DayRitualState
  today: Date
  lastCompletedCalendarDate: string | null
}

export interface DayRitualResult {
  tasks: Task[]
  daySubfolders: DaySubfolder[]
  dayRitualState: DayRitualState
}

export function getIsoWeekKey(date: Date): string {
  const thursday = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  thursday.setDate(thursday.getDate() - ((thursday.getDay() + 6) % 7) + 3)
  const year = thursday.getFullYear()
  const jan1 = new Date(year, 0, 1)
  const days = Math.floor((thursday.getTime() - jan1.getTime()) / 86_400_000)
  const week = Math.floor(days / 7) + 1
  return `${year}-W${String(week).padStart(2, '0')}`
}

function nowIso(): string {
  return new Date().toISOString()
}

function moveTasksFromSubfolder(
  tasks: Task[],
  subfolderId: string,
  toSection: Task['section'],
  toSubfolderId: string | null,
): Task[] {
  const ts = nowIso()
  return tasks.map((task) => {
    if (task.section !== 'laterDay' || task.subfolderId !== subfolderId) {
      return task
    }
    return {
      ...task,
      section: toSection,
      subfolderId: toSubfolderId,
      updatedAt: ts,
    }
  })
}

function removeSubfolderFromCatalog(
  catalog: DaySubfolder[],
  subfolderId: string,
): DaySubfolder[] {
  return catalog.filter((item) => item.id !== subfolderId)
}

function ensureTomorrowFirst(catalog: DaySubfolder[]): DaySubfolder[] {
  const eternal =
    catalog.find((item) => item.id === DAY_SUBFOLDER_TOMORROW_ID) ?? tomorrowSubfolder()
  const rest = catalog.filter((item) => item.id !== DAY_SUBFOLDER_TOMORROW_ID)
  return [eternal, ...rest]
}

function collectCatchUpFolderIds(
  today: Date,
  lastCompletedCalendarDate: string | null,
): Set<string> {
  const ids = new Set<string>()
  if (!lastCompletedCalendarDate) {
    return ids
  }

  const todayKey = formatLocalCalendarDate(today)
  let cursor = addDaysToCalendarDate(lastCompletedCalendarDate, 1)

  while (cursor < todayKey) {
    const cursorDate = parseLocalCalendarDate(cursor)
    const removed = getWeekdayFolderIdForRitualDay(cursorDate.getDay())
    if (removed) {
      ids.add(removed)
    }
    cursor = addDaysToCalendarDate(cursor, 1)
  }

  return ids
}

function runCatchUp(input: DayRitualInput): Pick<DayRitualResult, 'tasks' | 'daySubfolders'> {
  let { tasks, daySubfolders } = input
  const catchUpIds = collectCatchUpFolderIds(
    input.today,
    input.lastCompletedCalendarDate,
  )

  for (const folderId of catchUpIds) {
    if (!daySubfolders.some((item) => item.id === folderId)) {
      continue
    }
    tasks = moveTasksFromSubfolder(tasks, folderId, 'today', null)
    daySubfolders = removeSubfolderFromCatalog(daySubfolders, folderId)
  }

  return { tasks, daySubfolders }
}

export function runDayRitual(input: DayRitualInput): DayRitualResult {
  let dayRitualState = input.dayRitualState ?? { ...EMPTY_DAY_RITUAL_STATE }
  const caught = runCatchUp(input)
  let tasks = caught.tasks
  let daySubfolders = caught.daySubfolders

  const dow = input.today.getDay()
  const weekKey = getIsoWeekKey(input.today)

  tasks = moveTasksFromSubfolder(tasks, DAY_SUBFOLDER_TOMORROW_ID, 'today', null)

  switch (dow) {
    case 0: {
      for (const def of WEEKDAY_DAY_FOLDER_DEFS) {
        if (daySubfolders.some((item) => item.id === def.id)) {
          tasks = moveTasksFromSubfolder(tasks, def.id, 'today', null)
        }
      }
      daySubfolders = catalogOnlyTomorrow()
      dayRitualState = { isoWeekKey: weekKey, mondayFoldersCreated: false }
      break
    }
    case 1: {
      daySubfolders = buildMondayCatalog()
      dayRitualState = { isoWeekKey: weekKey, mondayFoldersCreated: true }
      break
    }
    default: {
      if (dow === 2 && !dayRitualState.mondayFoldersCreated) {
        dayRitualState = {
          isoWeekKey: weekKey,
          mondayFoldersCreated: false,
        }
      }

      const sourceId = getWeekdayFolderIdForRitualDay(dow)
      if (sourceId && daySubfolders.some((item) => item.id === sourceId)) {
        tasks = moveTasksFromSubfolder(
          tasks,
          sourceId,
          'laterDay',
          DAY_SUBFOLDER_TOMORROW_ID,
        )
        daySubfolders = removeSubfolderFromCatalog(daySubfolders, sourceId)
      }
      daySubfolders = ensureTomorrowFirst(daySubfolders)
      if (dayRitualState.isoWeekKey !== weekKey) {
        dayRitualState = { ...dayRitualState, isoWeekKey: weekKey }
      }
      break
    }
  }

  return { tasks, daySubfolders, dayRitualState }
}
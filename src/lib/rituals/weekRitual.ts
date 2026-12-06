import { DAY_SUBFOLDER_TOMORROW_ID } from '../../types/subfolder'
import type { WeekSubfolder } from '../../types/subfolder'
import type { Task } from '../../types/task'
import { formatLocalCalendarDate } from './calendar'
import {
  getActiveWeekFolderMondayIso,
  isWeekFolderOverdue,
  parseWeekSubfolderMonday,
} from './weekFoldersCatalog'

export interface WeekRitualInput {
  tasks: Task[]
  weekSubfolders: WeekSubfolder[]
  today: Date
}

export interface WeekRitualResult {
  tasks: Task[]
  weekSubfolders: WeekSubfolder[]
}

function nowIso(): string {
  return new Date().toISOString()
}

function moveTasksFromWeekFolder(
  tasks: Task[],
  folderId: string,
  toSection: Task['section'],
  toSubfolderId: string | null,
): Task[] {
  const ts = nowIso()
  return tasks.map((task) => {
    if (task.section !== 'laterWeek' || task.subfolderId !== folderId) {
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

function removeWeekFolder(catalog: WeekSubfolder[], folderId: string): WeekSubfolder[] {
  return catalog.filter((item) => item.id !== folderId)
}

function folderMondayIso(folder: WeekSubfolder): string | null {
  const monday = parseWeekSubfolderMonday(folder.id)
  if (!monday) {
    return null
  }
  return formatLocalCalendarDate(monday)
}

/** Н3: просроченные недельные папки → «Сегодня» (`PROJECT.md` §3.2, пример G). */
export function runWeekN3CatchUp(input: WeekRitualInput): WeekRitualResult {
  let { tasks, weekSubfolders } = input

  for (const folder of [...weekSubfolders]) {
    const mondayIso = folderMondayIso(folder)
    if (!mondayIso || !isWeekFolderOverdue(mondayIso, input.today)) {
      continue
    }
    tasks = moveTasksFromWeekFolder(tasks, folder.id, 'today', null)
    weekSubfolders = removeWeekFolder(weekSubfolders, folder.id)
  }

  return { tasks, weekSubfolders }
}

function runSundayWeekStep(input: WeekRitualInput): WeekRitualResult {
  let { tasks, weekSubfolders } = runWeekN3CatchUp(input)
  const activeId = getActiveWeekFolderMondayIso(input.today, 0)
  if (!weekSubfolders.some((item) => item.id === activeId)) {
    return { tasks, weekSubfolders }
  }
  tasks = moveTasksFromWeekFolder(
    tasks,
    activeId,
    'laterDay',
    DAY_SUBFOLDER_TOMORROW_ID,
  )
  return { tasks, weekSubfolders }
}

function runMondayWeekStep(input: WeekRitualInput): WeekRitualResult {
  let { tasks, weekSubfolders } = runWeekN3CatchUp(input)
  const activeId = getActiveWeekFolderMondayIso(input.today, 1)
  if (!weekSubfolders.some((item) => item.id === activeId)) {
    return { tasks, weekSubfolders }
  }
  tasks = moveTasksFromWeekFolder(
    tasks,
    activeId,
    'laterDay',
    DAY_SUBFOLDER_TOMORROW_ID,
  )
  weekSubfolders = removeWeekFolder(weekSubfolders, activeId)
  return { tasks, weekSubfolders }
}

/** Недельный этап цепочки (только вс и пн). */
export function runWeekRitual(input: WeekRitualInput): WeekRitualResult {
  const dow = input.today.getDay()
  if (dow === 0) {
    return runSundayWeekStep(input)
  }
  if (dow === 1) {
    return runMondayWeekStep(input)
  }
  return { tasks: input.tasks, weekSubfolders: input.weekSubfolders }
}
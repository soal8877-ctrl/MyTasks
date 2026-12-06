import type { WeekSubfolder } from '../../types/subfolder'
import type { Task } from '../../types/task'
import { buildWeekFoldersForMonthFirst } from './weekFoldersCatalog'

export interface MonthFirstRitualInput {
  tasks: Task[]
  weekSubfolders: WeekSubfolder[]
  today: Date
}

export interface MonthFirstRitualResult {
  tasks: Task[]
  weekSubfolders: WeekSubfolder[]
}

function nowIso(): string {
  return new Date().toISOString()
}

/** Ритуал 1-го числа: новый каталог недель с нуля (`PROJECT.md` §3.2, пример E). */
export function runMonthFirstRitual(input: MonthFirstRitualInput): MonthFirstRitualResult {
  const removedIds = new Set(input.weekSubfolders.map((item) => item.id))
  let tasks = input.tasks

  if (removedIds.size > 0) {
    const ts = nowIso()
    tasks = tasks.map((task) => {
      if (task.section !== 'laterWeek' || !task.subfolderId || !removedIds.has(task.subfolderId)) {
        return task
      }
      return {
        ...task,
        section: 'today',
        subfolderId: null,
        updatedAt: ts,
      }
    })
  }

  return {
    tasks,
    weekSubfolders: buildWeekFoldersForMonthFirst(input.today),
  }
}
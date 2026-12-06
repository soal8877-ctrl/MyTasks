import type { TaskSection } from './section'
import type { Task } from './task'
import { sectionsWithSubfolders } from './section'

export interface TaskListLocation {
  section: TaskSection
  subfolderId: string | null
}

export function flatLocation(section: TaskSection): TaskListLocation {
  return { section, subfolderId: null }
}

export function daySubfolderLocation(subfolderId: string): TaskListLocation {
  return { section: 'laterDay', subfolderId }
}

export function weekSubfolderLocation(subfolderId: string): TaskListLocation {
  return { section: 'laterWeek', subfolderId }
}

export function locationKey(location: TaskListLocation): string {
  return `${location.section}:${location.subfolderId ?? ''}`
}

export function locationsEqual(a: TaskListLocation, b: TaskListLocation): boolean {
  return a.section === b.section && a.subfolderId === b.subfolderId
}

export function taskMatchesLocation(task: Task, location: TaskListLocation): boolean {
  if (task.section !== location.section) {
    return false
  }
  if (sectionsWithSubfolders(task.section)) {
    return (task.subfolderId ?? null) === location.subfolderId
  }
  return (task.subfolderId ?? null) === null
}
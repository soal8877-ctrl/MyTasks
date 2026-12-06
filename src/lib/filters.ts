import { taskMatchesLocation, type TaskListLocation } from '../types/location'
import type { Task } from '../types/task'

export function filterTasksByLocation(
  tasks: Task[],
  location: TaskListLocation,
): Task[] {
  return tasks.filter((task) => taskMatchesLocation(task, location))
}

/** @deprecated используйте filterTasksByLocation */
export function filterTasksBySection(
  tasks: Task[],
  section: TaskListLocation['section'],
): Task[] {
  return tasks.filter((task) => {
    if (task.section !== section) {
      return false
    }
    if (section === 'laterDay' || section === 'laterWeek') {
      return task.subfolderId === null
    }
    return task.subfolderId === null
  })
}
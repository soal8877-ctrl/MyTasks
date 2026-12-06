import type { TaskFilter } from '../types/filter'
import type { TaskSection } from '../types/section'
import type { Task } from '../types/task'

export function filterTasksBySection(tasks: Task[], section: TaskSection): Task[] {
  return tasks.filter((task) => task.section === section)
}

export function filterTasks(tasks: Task[], filter: TaskFilter): Task[] {
  switch (filter) {
    case 'active':
      return tasks.filter((task) => task.status === 'active')
    case 'done':
      return tasks.filter((task) => task.status === 'done')
    default:
      return tasks
  }
}

export function countTasks(tasks: Task[]): { active: number; done: number } {
  let active = 0
  let done = 0
  for (const task of tasks) {
    if (task.status === 'done') {
      done += 1
    } else {
      active += 1
    }
  }
  return { active, done }
}
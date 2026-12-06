import type { TaskSection } from '../types/section'
import type { Task } from '../types/task'

export function filterTasksBySection(tasks: Task[], section: TaskSection): Task[] {
  return tasks.filter((task) => task.section === section)
}
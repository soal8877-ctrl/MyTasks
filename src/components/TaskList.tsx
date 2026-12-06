import type { Task } from '../types/task'
import { TaskItem } from './TaskItem'

interface TaskListProps {
  tasks: Task[]
  selectedTaskId: string | null
  emptyMessage: string
  onSelect: (id: string) => void
  onToggle: (id: string) => void
  onUpdateTitle: (id: string, title: string) => void
  onDelete: (id: string) => void
}

export function TaskList({
  tasks,
  selectedTaskId,
  emptyMessage,
  onSelect,
  onToggle,
  onUpdateTitle,
  onDelete,
}: TaskListProps) {
  if (tasks.length === 0) {
    return (
      <p className="task-list__empty" role="status">
        {emptyMessage}
      </p>
    )
  }

  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          selected={task.id === selectedTaskId}
          onSelect={onSelect}
          onToggle={onToggle}
          onUpdateTitle={onUpdateTitle}
          onDelete={onDelete}
        />
      ))}
    </ul>
  )
}
import type { Task } from '../types/task'

interface TaskDescriptionPanelProps {
  task: Task | null
  onDescriptionChange: (id: string, description: string) => void
}

export function TaskDescriptionPanel({
  task,
  onDescriptionChange,
}: TaskDescriptionPanelProps) {
  const textareaId = 'task-description'

  return (
    <div className="side-panel task-description">
      <label className="task-description__label" htmlFor={textareaId}>
        Описание задачи:
      </label>
      <textarea
        id={textareaId}
        className="task-description__field"
        placeholder={
          task ? 'Добавьте подробности…' : 'Выберите задачу в списке по центру'
        }
        value={task?.description ?? ''}
        disabled={task === null}
        onChange={(event) => {
          if (task) {
            onDescriptionChange(task.id, event.target.value)
          }
        }}
      />
    </div>
  )
}
import { useRef, type ChangeEvent } from 'react'
import type { Task } from '../types/task'

interface TaskDescriptionPanelProps {
  task: Task | null
  onDescriptionChange: (id: string, description: string) => void
  onExportBackup: () => void
  onImportBackupFile: (file: File) => void
}

export function TaskDescriptionPanel({
  task,
  onDescriptionChange,
  onExportBackup,
  onImportBackupFile,
}: TaskDescriptionPanelProps) {
  const textareaId = 'task-description'
  const fileInputRef = useRef<HTMLInputElement>(null)

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (file) {
      onImportBackupFile(file)
    }
  }

  return (
    <div className="side-panel task-description">
      <div className="task-description__header">
        <label className="task-description__label" htmlFor={textareaId}>
          Описание задачи:
        </label>
        <div className="task-description__backup-actions">
          <button
            type="button"
            className="task-description__backup-btn"
            onClick={onExportBackup}
            title="Скачать все данные в JSON"
          >
            Скачать JSON
          </button>
          <button
            type="button"
            className="task-description__backup-btn"
            onClick={() => fileInputRef.current?.click()}
            title="Загрузить данные из JSON"
          >
            Загрузить JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            className="task-description__file-input"
            accept=".json,application/json"
            onChange={handleFileChange}
          />
        </div>
      </div>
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
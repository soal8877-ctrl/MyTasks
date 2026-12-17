import { useRef, type ChangeEvent } from 'react'
import type { JSONContent } from '@tiptap/core'
import type { Task } from '../types/task'
import { TaskDescriptionEditor } from './TaskDescriptionEditor'

interface TaskDescriptionPanelProps {
  task: Task | null
  onDescriptionDocChange: (
    id: string,
    descriptionDoc: JSONContent,
    plainText: string,
  ) => void
  onExportBackup: () => void
  onImportBackupFile: (file: File) => void
}

export function TaskDescriptionPanel({
  task,
  onDescriptionDocChange,
  onExportBackup,
  onImportBackupFile,
}: TaskDescriptionPanelProps) {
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
        <span className="task-description__label">Описание задачи:</span>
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
      <TaskDescriptionEditor task={task} onChange={onDescriptionDocChange} />
    </div>
  )
}
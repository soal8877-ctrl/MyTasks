import { type DragEvent, useEffect, useRef, useState } from 'react'
import { TASK_DRAG_ID_MIME } from '../lib/drag'
import type { Task } from '../types/task'

interface TaskItemProps {
  task: Task
  selected: boolean
  onSelect: (id: string) => void
  onToggle: (id: string) => void
  onUpdateTitle: (id: string, title: string) => void
  onDelete: (id: string) => void
}

export function TaskItem({
  task,
  selected,
  onSelect,
  onToggle,
  onUpdateTitle,
  onDelete,
}: TaskItemProps) {
  const [editing, setEditing] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [draft, setDraft] = useState(task.title)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!editing) {
      setDraft(task.title)
    }
  }, [task.title, editing])

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus()
      inputRef.current?.select()
    }
  }, [editing])

  function startEditing() {
    setDraft(task.title)
    setEditing(true)
  }

  function commitEdit() {
    setEditing(false)
    onUpdateTitle(task.id, draft)
  }

  function cancelEdit() {
    setDraft(task.title)
    setEditing(false)
  }

  const isDone = task.status === 'done'

  function handleDragStart(event: DragEvent<HTMLLIElement>) {
    if (editing) {
      event.preventDefault()
      return
    }
    event.dataTransfer.setData(TASK_DRAG_ID_MIME, task.id)
    event.dataTransfer.effectAllowed = 'move'
    setDragging(true)
  }

  function handleDragEnd() {
    setDragging(false)
  }

  return (
    <li
      className={`task-item${isDone ? ' task-item--done' : ''}${selected ? ' task-item--selected' : ''}${dragging ? ' task-item--dragging' : ''}`}
      draggable={!editing}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <input
        type="checkbox"
        className="task-item__checkbox"
        checked={isDone}
        onChange={() => onToggle(task.id)}
        aria-label={isDone ? 'Отметить как активную' : 'Отметить как выполненную'}
      />

      {editing ? (
        <input
          ref={inputRef}
          type="text"
          className="task-item__edit"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={commitEdit}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              commitEdit()
            }
            if (event.key === 'Escape') {
              event.preventDefault()
              cancelEdit()
            }
          }}
          aria-label="Редактирование названия задачи"
        />
      ) : (
        <button
          type="button"
          className="task-item__title"
          onClick={() => onSelect(task.id)}
          onDoubleClick={startEditing}
          title="Клик — выбрать, двойной клик — редактировать"
        >
          {task.title}
        </button>
      )}

      <div className="task-item__actions">
        {!editing && (
          <button
            type="button"
            className="task-item__action"
            onClick={startEditing}
            aria-label="Редактировать"
          >
            Изменить
          </button>
        )}
        <button
          type="button"
          className="task-item__action task-item__action--danger"
          onClick={() => onDelete(task.id)}
          aria-label="Удалить"
        >
          Удалить
        </button>
      </div>
    </li>
  )
}
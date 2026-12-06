import { type DragEvent, useState } from 'react'
import { TASK_DRAG_ID_MIME } from '../lib/drag'
import { TASK_SECTIONS, type TaskSection } from '../types/section'

interface SidebarNavProps {
  section: TaskSection
  onSectionChange: (section: TaskSection) => void
  onTaskDrop: (taskId: string, section: TaskSection) => void
}

export function SidebarNav({
  section,
  onSectionChange,
  onTaskDrop,
}: SidebarNavProps) {
  const [dropTarget, setDropTarget] = useState<TaskSection | null>(null)

  function handleDragOver(event: DragEvent<HTMLButtonElement>, target: TaskSection) {
    if (!event.dataTransfer.types.includes(TASK_DRAG_ID_MIME)) {
      return
    }
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
    setDropTarget(target)
  }

  function handleDragLeave(event: DragEvent<HTMLButtonElement>, target: TaskSection) {
    const related = event.relatedTarget as Node | null
    if (related && event.currentTarget.contains(related)) {
      return
    }
    if (dropTarget === target) {
      setDropTarget(null)
    }
  }

  function handleDrop(event: DragEvent<HTMLButtonElement>, target: TaskSection) {
    event.preventDefault()
    setDropTarget(null)
    const taskId = event.dataTransfer.getData(TASK_DRAG_ID_MIME)
    if (!taskId) {
      return
    }
    onTaskDrop(taskId, target)
  }

  return (
    <nav className="side-panel" aria-label="Разделы задач">
      <p className="side-panel__hint">Перетащите задачу на раздел</p>
      <ul className="side-nav">
        {TASK_SECTIONS.map((item) => (
          <li key={item.id} className="side-nav__item">
            <button
              type="button"
              className={`side-nav__button${item.id === 'inbox' ? ' side-nav__button--inbox' : ''}${section === item.id ? ' side-nav__button--active' : ''}${dropTarget === item.id ? ' side-nav__button--drop' : ''}`}
              aria-current={section === item.id ? 'page' : undefined}
              onClick={() => onSectionChange(item.id)}
              onDragOver={(event) => handleDragOver(event, item.id)}
              onDragLeave={(event) => handleDragLeave(event, item.id)}
              onDrop={(event) => handleDrop(event, item.id)}
            >
              {item.label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}
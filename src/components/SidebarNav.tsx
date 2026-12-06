import { type DragEvent, useEffect, useState } from 'react'
import { TASK_DRAG_ID_MIME } from '../lib/drag'
import {
  getSectionLabel,
  laterDayGroupContains,
  SIDEBAR_NAV_ITEMS,
  type TaskSection,
} from '../types/section'

interface SidebarNavProps {
  section: TaskSection
  onSectionChange: (section: TaskSection) => void
  onTaskDrop: (taskId: string, section: TaskSection) => void
}

function sectionButtonClass(
  id: TaskSection,
  section: TaskSection,
  dropTarget: TaskSection | null,
  nested: boolean,
): string {
  const classes = ['side-nav__button']
  if (nested) {
    classes.push('side-nav__button--nested')
  }
  if (id === 'inbox') {
    classes.push('side-nav__button--inbox')
  }
  if (section === id) {
    classes.push('side-nav__button--active')
  }
  if (dropTarget === id) {
    classes.push('side-nav__button--drop')
  }
  return classes.join(' ')
}

export function SidebarNav({
  section,
  onSectionChange,
  onTaskDrop,
}: SidebarNavProps) {
  const [dropTarget, setDropTarget] = useState<TaskSection | null>(null)
  const [laterDayOpen, setLaterDayOpen] = useState(() =>
    laterDayGroupContains(section),
  )

  useEffect(() => {
    if (laterDayGroupContains(section)) {
      setLaterDayOpen(true)
    }
  }, [section])

  function handleDragOver(event: DragEvent<HTMLElement>, target: TaskSection) {
    if (!event.dataTransfer.types.includes(TASK_DRAG_ID_MIME)) {
      return
    }
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
    setDropTarget(target)
  }

  function handleDragLeave(
    event: DragEvent<HTMLElement>,
    target: TaskSection,
  ) {
    const related = event.relatedTarget as Node | null
    if (related && event.currentTarget.contains(related)) {
      return
    }
    if (dropTarget === target) {
      setDropTarget(null)
    }
  }

  function handleDrop(event: DragEvent<HTMLElement>, target: TaskSection) {
    event.preventDefault()
    setDropTarget(null)
    const taskId = event.dataTransfer.getData(TASK_DRAG_ID_MIME)
    if (!taskId) {
      return
    }
    onTaskDrop(taskId, target)
  }

  function renderSectionButton(id: TaskSection, nested: boolean) {
    const label = getSectionLabel(id)
    return (
      <button
        type="button"
        className={sectionButtonClass(id, section, dropTarget, nested)}
        aria-current={section === id ? 'page' : undefined}
        onClick={() => onSectionChange(id)}
        onDragOver={(event) => handleDragOver(event, id)}
        onDragLeave={(event) => handleDragLeave(event, id)}
        onDrop={(event) => handleDrop(event, id)}
      >
        {label}
      </button>
    )
  }

  return (
    <nav className="side-panel" aria-label="Разделы задач">
      <p className="side-panel__hint">Перетащите задачу на раздел</p>
      <ul className="side-nav">
        {SIDEBAR_NAV_ITEMS.map((item) => {
          if (item.type === 'section') {
            return (
              <li key={item.section} className="side-nav__item">
                {renderSectionButton(item.section, false)}
              </li>
            )
          }

          const dropSection = item.children[0]
          const groupDropActive = dropTarget === dropSection
          const groupChildActive = item.children.includes(section)

          return (
            <li key={item.id} className="side-nav__item side-nav__item--group">
              <button
                type="button"
                className={`side-nav__group-header${groupChildActive ? ' side-nav__group-header--open-section' : ''}${groupDropActive ? ' side-nav__button--drop' : ''}`}
                aria-expanded={laterDayOpen}
                onClick={() => setLaterDayOpen((open) => !open)}
                onDragOver={(event) => handleDragOver(event, dropSection)}
                onDragLeave={(event) => handleDragLeave(event, dropSection)}
                onDrop={(event) => handleDrop(event, dropSection)}
              >
                <span className="side-nav__group-chevron" aria-hidden>
                  {laterDayOpen ? '▾' : '▸'}
                </span>
                <span className="side-nav__group-label">{item.label}</span>
              </button>
              {laterDayOpen && (
                <ul className="side-nav side-nav--nested">
                  {item.children.map((childId) => (
                    <li key={childId} className="side-nav__item">
                      {renderSectionButton(childId, true)}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
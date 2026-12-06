import { type DragEvent, useEffect, useState } from 'react'
import { defaultDayDropSubfolderId, getDaySubfolderLabel } from '../lib/dayFolders'
import { getWeekSubfolderLabel } from '../lib/weekFolders'
import { TASK_DRAG_ID_MIME } from '../lib/drag'
import {
  daySubfolderLocation,
  flatLocation,
  locationKey,
  locationsEqual,
  weekSubfolderLocation,
  type TaskListLocation,
} from '../types/location'
import {
  getSectionLabel,
  laterDayGroupActive,
  laterWeekGroupActive,
  SIDEBAR_NAV_ITEMS,
  type TaskSection,
} from '../types/section'
import type { DaySubfolder, WeekSubfolder } from '../types/subfolder'

interface SidebarNavProps {
  location: TaskListLocation
  daySubfolders: DaySubfolder[]
  weekSubfolders: WeekSubfolder[]
  onLocationChange: (location: TaskListLocation) => void
  onTaskDrop: (taskId: string, location: TaskListLocation) => void
}

function navButtonClass(
  isActive: boolean,
  isDrop: boolean,
  nested: boolean,
  variant: 'inbox' | 'today' | 'default',
): string {
  const classes = ['side-nav__button']
  if (nested) {
    classes.push('side-nav__button--nested')
  }
  if (variant === 'inbox') {
    classes.push('side-nav__button--inbox')
  }
  if (variant === 'today') {
    classes.push('side-nav__button--today')
  }
  if (isActive) {
    classes.push('side-nav__button--active')
  }
  if (isDrop) {
    classes.push('side-nav__button--drop')
  }
  return classes.join(' ')
}

export function SidebarNav({
  location,
  daySubfolders,
  weekSubfolders,
  onLocationChange,
  onTaskDrop,
}: SidebarNavProps) {
  const [dropTargetKey, setDropTargetKey] = useState<string | null>(null)
  const [laterDayOpen, setLaterDayOpen] = useState(() =>
    laterDayGroupActive(location.section, location.subfolderId),
  )
  const [laterWeekOpen, setLaterWeekOpen] = useState(() =>
    laterWeekGroupActive(location.section, location.subfolderId),
  )

  useEffect(() => {
    if (laterDayGroupActive(location.section, location.subfolderId)) {
      setLaterDayOpen(true)
    }
    if (laterWeekGroupActive(location.section, location.subfolderId)) {
      setLaterWeekOpen(true)
    }
  }, [location.section, location.subfolderId])

  function handleDragOver(event: DragEvent<HTMLElement>, target: TaskListLocation) {
    if (!event.dataTransfer.types.includes(TASK_DRAG_ID_MIME)) {
      return
    }
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
    setDropTargetKey(locationKey(target))
  }

  function handleDragLeave(event: DragEvent<HTMLElement>, target: TaskListLocation) {
    const related = event.relatedTarget as Node | null
    if (related && event.currentTarget.contains(related)) {
      return
    }
    if (dropTargetKey === locationKey(target)) {
      setDropTargetKey(null)
    }
  }

  function handleDrop(event: DragEvent<HTMLElement>, target: TaskListLocation) {
    event.preventDefault()
    setDropTargetKey(null)
    const taskId = event.dataTransfer.getData(TASK_DRAG_ID_MIME)
    if (!taskId) {
      return
    }
    onTaskDrop(taskId, target)
  }

  function renderFlatSection(section: TaskSection) {
    const loc = flatLocation(section)
    const key = locationKey(loc)
    const variant = section === 'inbox' ? 'inbox' : section === 'today' ? 'today' : 'default'
    return (
      <button
        type="button"
        className={navButtonClass(
          locationsEqual(location, loc),
          dropTargetKey === key,
          false,
          variant,
        )}
        aria-current={locationsEqual(location, loc) ? 'page' : undefined}
        onClick={() => onLocationChange(loc)}
        onDragOver={(event) => handleDragOver(event, loc)}
        onDragLeave={(event) => handleDragLeave(event, loc)}
        onDrop={(event) => handleDrop(event, loc)}
      >
        {getSectionLabel(section)}
      </button>
    )
  }

  function renderDaySubfolder(subfolderId: string) {
    const loc = daySubfolderLocation(subfolderId)
    const key = locationKey(loc)
    const label = getDaySubfolderLabel(subfolderId, daySubfolders)
    return (
      <button
        type="button"
        className={navButtonClass(
          locationsEqual(location, loc),
          dropTargetKey === key,
          true,
          'default',
        )}
        aria-current={locationsEqual(location, loc) ? 'page' : undefined}
        onClick={() => onLocationChange(loc)}
        onDragOver={(event) => handleDragOver(event, loc)}
        onDragLeave={(event) => handleDragLeave(event, loc)}
        onDrop={(event) => handleDrop(event, loc)}
      >
        {label}
      </button>
    )
  }

  function renderWeekSubfolder(subfolderId: string) {
    const loc = weekSubfolderLocation(subfolderId)
    const key = locationKey(loc)
    const label = getWeekSubfolderLabel(subfolderId, weekSubfolders)
    return (
      <button
        type="button"
        className={navButtonClass(
          locationsEqual(location, loc),
          dropTargetKey === key,
          true,
          'default',
        )}
        aria-current={locationsEqual(location, loc) ? 'page' : undefined}
        onClick={() => onLocationChange(loc)}
        onDragOver={(event) => handleDragOver(event, loc)}
        onDragLeave={(event) => handleDragLeave(event, loc)}
        onDrop={(event) => handleDrop(event, loc)}
      >
        {label}
      </button>
    )
  }

  const defaultDayDrop = daySubfolderLocation(defaultDayDropSubfolderId(daySubfolders))
  const defaultDayDropKey = locationKey(defaultDayDrop)

  return (
    <nav className="side-panel" aria-label="Разделы задач">
      <p className="side-panel__hint">Перетащите задачу на раздел</p>
      <ul className="side-nav">
        {SIDEBAR_NAV_ITEMS.map((item) => {
          if (item.type === 'section') {
            return (
              <li key={item.section} className="side-nav__item">
                {renderFlatSection(item.section)}
              </li>
            )
          }

          if (item.section === 'laterDay') {
            const groupDropActive = dropTargetKey === defaultDayDropKey
            const groupChildActive = laterDayGroupActive(
              location.section,
              location.subfolderId,
            )

            return (
              <li key={item.id} className="side-nav__item side-nav__item--group">
                <button
                  type="button"
                  className={`side-nav__group-header${groupChildActive ? ' side-nav__group-header--open-section' : ''}${groupDropActive ? ' side-nav__button--drop' : ''}`}
                  aria-expanded={laterDayOpen}
                  onClick={() => setLaterDayOpen((open) => !open)}
                  onDragOver={(event) => handleDragOver(event, defaultDayDrop)}
                  onDragLeave={(event) => handleDragLeave(event, defaultDayDrop)}
                  onDrop={(event) => handleDrop(event, defaultDayDrop)}
                >
                  <span className="side-nav__group-chevron" aria-hidden>
                    {laterDayOpen ? '▾' : '▸'}
                  </span>
                  <span className="side-nav__group-label">{item.label}</span>
                </button>
                {laterDayOpen && (
                  <ul className="side-nav side-nav--nested">
                    {daySubfolders.map((sub) => (
                      <li key={sub.id} className="side-nav__item">
                        {renderDaySubfolder(sub.id)}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            )
          }

          const groupChildActive = laterWeekGroupActive(
            location.section,
            location.subfolderId,
          )

          return (
            <li key={item.id} className="side-nav__item side-nav__item--group">
              <button
                type="button"
                className={`side-nav__group-header${groupChildActive ? ' side-nav__group-header--open-section' : ''}`}
                aria-expanded={laterWeekOpen}
                onClick={() => setLaterWeekOpen((open) => !open)}
              >
                <span className="side-nav__group-chevron" aria-hidden>
                  {laterWeekOpen ? '▾' : '▸'}
                </span>
                <span className="side-nav__group-label">{item.label}</span>
              </button>
              {laterWeekOpen && (
                <ul className="side-nav side-nav--nested">
                  {weekSubfolders.map((sub) => (
                    <li key={sub.id} className="side-nav__item">
                      {renderWeekSubfolder(sub.id)}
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
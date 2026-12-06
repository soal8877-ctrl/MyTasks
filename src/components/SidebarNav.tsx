import { TASK_SECTIONS, type TaskSection } from '../types/section'

interface SidebarNavProps {
  section: TaskSection
  onSectionChange: (section: TaskSection) => void
}

export function SidebarNav({ section, onSectionChange }: SidebarNavProps) {
  return (
    <nav className="side-panel" aria-label="Разделы задач">
      <ul className="side-nav">
        {TASK_SECTIONS.map((item) => (
          <li key={item.id} className="side-nav__item">
            <button
              type="button"
              className={`side-nav__button${item.id === 'inbox' ? ' side-nav__button--inbox' : ''}${section === item.id ? ' side-nav__button--active' : ''}`}
              aria-current={section === item.id ? 'page' : undefined}
              onClick={() => onSectionChange(item.id)}
            >
              {item.label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}
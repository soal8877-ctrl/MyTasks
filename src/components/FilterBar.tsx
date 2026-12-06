import type { TaskFilter } from '../types/filter'

const FILTERS: { id: TaskFilter; label: string }[] = [
  { id: 'all', label: 'Все' },
  { id: 'active', label: 'Активные' },
  { id: 'done', label: 'Выполненные' },
]

interface FilterBarProps {
  filter: TaskFilter
  activeCount: number
  doneCount: number
  onFilterChange: (filter: TaskFilter) => void
}

export function FilterBar({
  filter,
  activeCount,
  doneCount,
  onFilterChange,
}: FilterBarProps) {
  return (
    <div className="filter-bar">
      <p className="filter-bar__stats" role="status">
        <span>{activeCount} активных</span>
        <span className="filter-bar__sep" aria-hidden="true">
          ·
        </span>
        <span>{doneCount} выполнено</span>
      </p>
      <div className="filter-bar__tabs" role="tablist" aria-label="Фильтр задач">
        {FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={filter === item.id}
            className={`filter-bar__tab${filter === item.id ? ' filter-bar__tab--active' : ''}`}
            onClick={() => onFilterChange(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  )
}
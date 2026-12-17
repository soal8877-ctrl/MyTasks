import { describe, expect, it } from 'vitest'
import { DAY_SUBFOLDER_TOMORROW_ID } from '../../types/subfolder'
import { DEFAULT_TASK_DESCRIPTION_FIELDS } from '../taskDefaults'
import type { Task } from '../../types/task'
import { runWeekN3CatchUp, runWeekRitual } from './weekRitual'

function localDate(y: number, m: number, d: number): Date {
  return new Date(y, m - 1, d, 9, 0, 0)
}

function weekTask(id: string, subfolderId: string, title = id): Task {
  return {
    id,
    title,
    ...DEFAULT_TASK_DESCRIPTION_FIELDS,
    section: 'laterWeek',
    subfolderId,
    status: 'active',
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
  }
}

const EXAMPLE_F_WEEKS = [
  { id: '2026-12-07', label: '07 – 13 дек' },
  { id: '2026-12-14', label: '14 – 20 дек' },
  { id: '2026-12-21', label: '21 – 27 дек' },
  { id: '2026-12-28', label: '28 – 03 янв' },
]

describe('runWeekRitual', () => {
  it('example F: Sunday moves active week tasks to laterDay/tomorrow', () => {
    const tasks = [weekTask('w1', '2026-12-07')]
    const result = runWeekRitual({
      tasks,
      weekSubfolders: [...EXAMPLE_F_WEEKS],
      today: localDate(2026, 12, 6),
    })
    const moved = result.tasks.find((t) => t.id === 'w1')
    expect(moved?.section).toBe('laterDay')
    expect(moved?.subfolderId).toBe(DAY_SUBFOLDER_TOMORROW_ID)
    expect(result.weekSubfolders.some((f) => f.id === '2026-12-07')).toBe(true)
    expect(result.weekSubfolders).toHaveLength(4)
  })

  it('example F: Monday clears active week folder', () => {
    const tasks = [weekTask('w1', '2026-12-07')]
    const result = runWeekRitual({
      tasks,
      weekSubfolders: [...EXAMPLE_F_WEEKS],
      today: localDate(2026, 12, 7),
    })
    expect(result.tasks.find((t) => t.id === 'w1')?.subfolderId).toBe(
      DAY_SUBFOLDER_TOMORROW_ID,
    )
    expect(result.weekSubfolders.some((f) => f.id === '2026-12-07')).toBe(false)
    expect(result.weekSubfolders.some((f) => f.id === '2026-12-14')).toBe(true)
  })

  it('example G: N3 on Tuesday moves overdue week to today', () => {
    const tasks = [weekTask('w1', '2026-12-07'), weekTask('w2', '2026-12-14')]
    const result = runWeekN3CatchUp({
      tasks,
      weekSubfolders: [...EXAMPLE_F_WEEKS],
      today: localDate(2026, 12, 8),
    })
    expect(result.tasks.find((t) => t.id === 'w1')?.section).toBe('today')
    expect(result.tasks.find((t) => t.id === 'w2')?.section).toBe('laterWeek')
    expect(result.weekSubfolders.some((f) => f.id === '2026-12-07')).toBe(false)
    expect(result.weekSubfolders.some((f) => f.id === '2026-12-14')).toBe(true)
  })
})
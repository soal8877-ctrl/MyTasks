import { describe, expect, it } from 'vitest'
import type { WeekSubfolder } from '../../types/subfolder'
import { DEFAULT_TASK_DESCRIPTION_FIELDS } from '../taskDefaults'
import type { Task } from '../../types/task'
import { runMonthFirstRitual } from './monthFirstRitual'

function localDate(y: number, m: number, d: number): Date {
  return new Date(y, m - 1, d, 9, 0, 0)
}

function weekTask(id: string, subfolderId: string): Task {
  return {
    id,
    title: id,
    ...DEFAULT_TASK_DESCRIPTION_FIELDS,
    section: 'laterWeek',
    subfolderId,
    status: 'active',
    createdAt: '2027-02-01T00:00:00.000Z',
    updatedAt: '2027-02-01T00:00:00.000Z',
  }
}

describe('runMonthFirstRitual', () => {
  it('example E: rebuilds four week folders on 1 Feb 2027', () => {
    const before: WeekSubfolder[] = [{ id: '2027-02-01', label: '01 – 07 фев' }]
    const result = runMonthFirstRitual({
      tasks: [],
      weekSubfolders: before,
      today: localDate(2027, 2, 1),
    })
    expect(result.weekSubfolders.map((f) => f.label)).toEqual([
      '08 – 14 фев',
      '15 – 21 фев',
      '22 – 28 фев',
      '01 – 07 мар',
    ])
  })

  it('moves stray week tasks to today when rebuilding catalog', () => {
    const result = runMonthFirstRitual({
      tasks: [weekTask('x', '2027-02-01')],
      weekSubfolders: [{ id: '2027-02-01', label: '01 – 07 фев' }],
      today: localDate(2027, 2, 1),
    })
    expect(result.tasks[0]?.section).toBe('today')
    expect(result.tasks[0]?.subfolderId).toBeNull()
  })
})
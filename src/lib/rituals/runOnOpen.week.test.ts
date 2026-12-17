import { describe, expect, it } from 'vitest'
import { DAY_SUBFOLDER_TOMORROW_ID } from '../../types/subfolder'
import { EMPTY_DAY_RITUAL_STATE } from '../../types/dayRitual'
import { EMPTY_RITUAL_META } from '../../types/ritual'
import { DEFAULT_TASK_DESCRIPTION_FIELDS } from '../taskDefaults'
import type { Task } from '../../types/task'
import { catalogOnlyTomorrow } from './dayFoldersCatalog'
import { runRitualOnOpen } from './runOnOpen'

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
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
  }
}

const WEEK_CATALOG = [
  { id: '2026-12-07', label: '07 – 13 дек' },
  { id: '2026-12-14', label: '14 – 20 дек' },
]

describe('runRitualOnOpen week integration', () => {
  it('boundary: Monday 1 Feb 2027 runs day, week, and monthFirst', async () => {
    const result = await runRitualOnOpen({
      now: localDate(2027, 2, 1),
      stepDelayMs: 0,
      state: {
        tasks: [],
        daySubfolders: catalogOnlyTomorrow(),
        weekSubfolders: [{ id: '2027-02-01', label: '01 – 07 фев' }],
        dayRitualState: { ...EMPTY_DAY_RITUAL_STATE },
        ritualMeta: { ...EMPTY_RITUAL_META },
      },
    })
    expect(result.completed).toBe(true)
    expect(result.state.weekSubfolders.map((f) => f.label)).toEqual([
      '08 – 14 фев',
      '15 – 21 фев',
      '22 – 28 фев',
      '01 – 07 мар',
    ])
  })

  it('example G: Tuesday applies N3 inside day step', async () => {
    const result = await runRitualOnOpen({
      now: localDate(2026, 12, 8),
      stepDelayMs: 0,
      state: {
        tasks: [weekTask('w', '2026-12-07')],
        daySubfolders: catalogOnlyTomorrow(),
        weekSubfolders: [...WEEK_CATALOG],
        dayRitualState: { isoWeekKey: '2026-W49', mondayFoldersCreated: false },
        ritualMeta: { lastCompletedCalendarDate: '2026-12-06' },
      },
    })
    expect(result.state.tasks.find((t) => t.id === 'w')?.section).toBe('today')
    expect(result.state.weekSubfolders.some((f) => f.id === '2026-12-07')).toBe(false)
    expect(result.state.weekSubfolders.some((f) => f.id === '2026-12-14')).toBe(true)
  })

  it('example F: Sunday week step moves tasks to tomorrow', async () => {
    const result = await runRitualOnOpen({
      now: localDate(2026, 12, 6),
      stepDelayMs: 0,
      state: {
        tasks: [weekTask('w', '2026-12-07')],
        daySubfolders: catalogOnlyTomorrow(),
        weekSubfolders: [...WEEK_CATALOG],
        dayRitualState: { ...EMPTY_DAY_RITUAL_STATE },
        ritualMeta: { lastCompletedCalendarDate: '2026-12-05' },
      },
    })
    const task = result.state.tasks.find((t) => t.id === 'w')
    expect(task?.section).toBe('laterDay')
    expect(task?.subfolderId).toBe(DAY_SUBFOLDER_TOMORROW_ID)
  })
})
import { describe, expect, it, vi } from 'vitest'
import { EMPTY_DAY_RITUAL_STATE } from '../../types/dayRitual'
import { EMPTY_RITUAL_META } from '../../types/ritual'
import { defaultDaySubfolders } from '../dayFolders'
import { DEFAULT_TASK_DESCRIPTION_FIELDS } from '../taskDefaults'
import { DAY_SUBFOLDER_TOMORROW_ID } from '../../types/subfolder'
import { runRitualOnOpen } from './runOnOpen'

const emptyWorkspace = {
  tasks: [],
  daySubfolders: defaultDaySubfolders(),
  weekSubfolders: [],
  dayRitualState: { ...EMPTY_DAY_RITUAL_STATE },
  ritualMeta: { ...EMPTY_RITUAL_META },
}

describe('runRitualOnOpen', () => {
  it('skips chain when ritual already completed today', async () => {
    const day = vi.fn()
    const result = await runRitualOnOpen({
      now: new Date(2026, 11, 9, 10, 0, 0),
      state: {
        ...emptyWorkspace,
        ritualMeta: { lastCompletedCalendarDate: '2026-12-09' },
      },
      runners: { day, week: vi.fn(), monthFirst: vi.fn() },
    })
    expect(result.completed).toBe(true)
    expect(result.state.ritualMeta.lastCompletedCalendarDate).toBe('2026-12-09')
    expect(day).not.toHaveBeenCalled()
  })

  it('runs day ritual and sets flag after successful chain', async () => {
    const result = await runRitualOnOpen({
      now: new Date(2026, 11, 9, 10, 0, 0),
      state: {
        ...emptyWorkspace,
        tasks: [
          {
            id: '1',
            title: 'T',
            ...DEFAULT_TASK_DESCRIPTION_FIELDS,
            section: 'laterDay',
            subfolderId: DAY_SUBFOLDER_TOMORROW_ID,
            status: 'active',
            createdAt: '',
            updatedAt: '',
          },
        ],
      },
      stepDelayMs: 0,
    })
    expect(result.completed).toBe(true)
    expect(result.state.ritualMeta.lastCompletedCalendarDate).toBe('2026-12-09')
    expect(result.state.tasks.some((t) => t.section === 'today')).toBe(true)
  })
})
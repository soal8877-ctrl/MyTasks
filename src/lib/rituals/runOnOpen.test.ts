import { describe, expect, it, vi } from 'vitest'
import { runRitualOnOpen } from './runOnOpen'

describe('runRitualOnOpen', () => {
  it('skips chain when ritual already completed today', async () => {
    const day = vi.fn()
    const result = await runRitualOnOpen({
      now: new Date(2026, 11, 9, 10, 0, 0),
      ritualMeta: { lastCompletedCalendarDate: '2026-12-09' },
      runners: { day, week: vi.fn(), monthFirst: vi.fn() },
    })
    expect(result.completed).toBe(true)
    expect(result.ritualMeta.lastCompletedCalendarDate).toBe('2026-12-09')
    expect(day).not.toHaveBeenCalled()
  })

  it('sets flag only after successful chain', async () => {
    const result = await runRitualOnOpen({
      now: new Date(2026, 11, 9, 10, 0, 0),
      ritualMeta: { lastCompletedCalendarDate: null },
      runners: {
        day: async () => {},
        week: async () => {},
        monthFirst: async () => {},
      },
      stepDelayMs: 0,
    })
    expect(result.completed).toBe(true)
    expect(result.ritualMeta.lastCompletedCalendarDate).toBe('2026-12-09')
  })
})
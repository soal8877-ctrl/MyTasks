import { describe, expect, it } from 'vitest'
import { buildRitualPlan } from './plan'

function localDate(y: number, m: number, d: number): Date {
  return new Date(y, m - 1, d, 9, 0, 0)
}

describe('buildRitualPlan', () => {
  it('includes only day on Tuesday', () => {
    const steps = buildRitualPlan(localDate(2026, 12, 8))
    expect(steps.map((s) => s.kind)).toEqual(['day'])
  })

  it('includes day and week on Sunday', () => {
    const steps = buildRitualPlan(localDate(2026, 12, 6))
    expect(steps.map((s) => s.kind)).toEqual(['day', 'week'])
  })

  it('includes day and week on Monday', () => {
    const steps = buildRitualPlan(localDate(2026, 12, 7))
    expect(steps.map((s) => s.kind)).toEqual(['day', 'week'])
  })

  it('includes monthFirst on the 1st (Wednesday)', () => {
    const steps = buildRitualPlan(localDate(2026, 4, 1))
    expect(steps.map((s) => s.kind)).toEqual(['day', 'monthFirst'])
  })

  it('includes day, week, and monthFirst on Monday 1 Feb 2027', () => {
    const steps = buildRitualPlan(localDate(2027, 2, 1))
    expect(steps.map((s) => s.kind)).toEqual(['day', 'week', 'monthFirst'])
  })
})
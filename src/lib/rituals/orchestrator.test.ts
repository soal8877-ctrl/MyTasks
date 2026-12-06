import { describe, expect, it, vi } from 'vitest'
import { runRitualChain } from './orchestrator'
import type { RitualStepDescriptor } from './plan'

const steps: RitualStepDescriptor[] = [
  { kind: 'day', label: 'Перенос задач' },
  { kind: 'week', label: 'Перенос задач' },
]

describe('runRitualChain', () => {
  it('runs steps in order', async () => {
    const order: string[] = []
    const onStepStart = vi.fn((step: RitualStepDescriptor) => {
      order.push(`start:${step.kind}`)
    })
    const runners = {
      day: vi.fn(async () => {
        order.push('run:day')
      }),
      week: vi.fn(async () => {
        order.push('run:week')
      }),
      monthFirst: vi.fn(async () => {}),
    }

    await runRitualChain(steps, runners, onStepStart)

    expect(order).toEqual(['start:day', 'run:day', 'start:week', 'run:week'])
    expect(onStepStart).toHaveBeenCalledTimes(2)
  })

  it('does not run later steps if a step throws', async () => {
    const week = vi.fn()
    await expect(
      runRitualChain(
        steps,
        {
          day: async () => {
            throw new Error('fail')
          },
          week,
          monthFirst: async () => {},
        },
        () => {},
      ),
    ).rejects.toThrow('fail')
    expect(week).not.toHaveBeenCalled()
  })
})
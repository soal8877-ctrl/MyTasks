import { formatLocalCalendarDate, needsRitualForToday } from './calendar'
import { runRitualChain } from './orchestrator'
import { buildRitualPlan } from './plan'
import { createStubRitualRunners } from './stubs'
import type { RitualMeta } from '../../types/ritual'
import type { RitualRunners } from './orchestrator'

export interface RitualOnOpenResult {
  completed: boolean
  ritualMeta: RitualMeta
}

export interface RunRitualOnOpenOptions {
  now?: Date
  ritualMeta: RitualMeta
  runners?: RitualRunners
  stepDelayMs?: number
  onStepStart?: (message: string) => void
}

/** Запуск цепочки при открытии. Флаг дня обновляется только при `completed: true`. */
export async function runRitualOnOpen(
  options: RunRitualOnOpenOptions,
): Promise<RitualOnOpenResult> {
  const now = options.now ?? new Date()
  const today = formatLocalCalendarDate(now)

  if (!needsRitualForToday(today, options.ritualMeta.lastCompletedCalendarDate)) {
    return { completed: true, ritualMeta: options.ritualMeta }
  }

  const runners = options.runners ?? createStubRitualRunners(options.stepDelayMs ?? 350)
  const steps = buildRitualPlan(now)

  await runRitualChain(steps, runners, (step) => {
    options.onStepStart?.(step.label)
  })

  return {
    completed: true,
    ritualMeta: { lastCompletedCalendarDate: today },
  }
}
import type { RitualRunners } from './orchestrator'

/** Заглушки этапов 6+7/8: без переноса задач. */
export function createStubRitualRunners(stepDelayMs = 0): RitualRunners {
  async function pause(): Promise<void> {
    if (stepDelayMs <= 0) {
      return
    }
    await new Promise((resolve) => setTimeout(resolve, stepDelayMs))
  }

  return {
    day: pause,
    week: pause,
    monthFirst: pause,
  }
}
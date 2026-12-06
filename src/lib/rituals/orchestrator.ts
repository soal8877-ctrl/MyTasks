import type { RitualStepDescriptor, RitualStepKind } from './plan'

export type RitualStepRunner = () => Promise<void>

export type RitualRunners = Record<RitualStepKind, RitualStepRunner>

export async function runRitualChain(
  steps: RitualStepDescriptor[],
  runners: RitualRunners,
  onStepStart: (step: RitualStepDescriptor, index: number) => void,
): Promise<void> {
  for (let index = 0; index < steps.length; index++) {
    const step = steps[index]!
    onStepStart(step, index)
    await runners[step.kind]()
  }
}
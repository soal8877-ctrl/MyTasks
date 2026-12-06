export type RitualStepKind = 'day' | 'week' | 'monthFirst'

export interface RitualStepDescriptor {
  kind: RitualStepKind
  /** Текст на overlay (пока общий для всех шагов). */
  label: string
}

const STEP_LABEL = 'Перенос задач'

/** Какие шаги запускать в эту локальную дату (`PROJECT.md` §1.4). */
export function buildRitualPlan(forDate: Date): RitualStepDescriptor[] {
  const steps: RitualStepDescriptor[] = [{ kind: 'day', label: STEP_LABEL }]

  const dayOfWeek = forDate.getDay()
  if (dayOfWeek === 0 || dayOfWeek === 1) {
    steps.push({ kind: 'week', label: STEP_LABEL })
  }

  if (forDate.getDate() === 1) {
    steps.push({ kind: 'monthFirst', label: STEP_LABEL })
  }

  return steps
}
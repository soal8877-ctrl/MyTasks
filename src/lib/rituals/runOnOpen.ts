import type { DayRitualState } from '../../types/dayRitual'
import type { RitualMeta } from '../../types/ritual'
import type { DaySubfolder, WeekSubfolder } from '../../types/subfolder'
import type { Task } from '../../types/task'
import { formatLocalCalendarDate, needsRitualForToday } from './calendar'
import { runDayRitual } from './dayRitual'
import { runRitualChain } from './orchestrator'
import type { RitualRunners } from './orchestrator'
import { buildRitualPlan } from './plan'
import { runMonthFirstRitual } from './monthFirstRitual'
import { runWeekN3CatchUp, runWeekRitual } from './weekRitual'

export interface RitualWorkspaceState {
  tasks: Task[]
  daySubfolders: DaySubfolder[]
  weekSubfolders: WeekSubfolder[]
  dayRitualState: DayRitualState
  ritualMeta: RitualMeta
}

export interface RitualOnOpenResult {
  completed: boolean
  state: RitualWorkspaceState
}

export interface RunRitualOnOpenOptions {
  state: RitualWorkspaceState
  now?: Date
  runners?: RitualRunners
  stepDelayMs?: number
  onStepStart?: (message: string) => void
}

function createDefaultRunners(workspace: RitualWorkspaceState, now: Date): RitualRunners {
  return {
    day: async () => {
      const result = runDayRitual({
        tasks: workspace.tasks,
        daySubfolders: workspace.daySubfolders,
        dayRitualState: workspace.dayRitualState,
        today: now,
        lastCompletedCalendarDate: workspace.ritualMeta.lastCompletedCalendarDate,
      })
      workspace.tasks = result.tasks
      workspace.daySubfolders = result.daySubfolders
      workspace.dayRitualState = result.dayRitualState

      const dow = now.getDay()
      if (dow >= 2 && dow <= 6) {
        const weekCatchUp = runWeekN3CatchUp({
          tasks: workspace.tasks,
          weekSubfolders: workspace.weekSubfolders,
          today: now,
        })
        workspace.tasks = weekCatchUp.tasks
        workspace.weekSubfolders = weekCatchUp.weekSubfolders
      }
    },
    week: async () => {
      const result = runWeekRitual({
        tasks: workspace.tasks,
        weekSubfolders: workspace.weekSubfolders,
        today: now,
      })
      workspace.tasks = result.tasks
      workspace.weekSubfolders = result.weekSubfolders
    },
    monthFirst: async () => {
      const result = runMonthFirstRitual({
        tasks: workspace.tasks,
        weekSubfolders: workspace.weekSubfolders,
        today: now,
      })
      workspace.tasks = result.tasks
      workspace.weekSubfolders = result.weekSubfolders
    },
  }
}

/** Запуск цепочки при открытии. Флаг дня обновляется только при `completed: true`. */
export async function runRitualOnOpen(
  options: RunRitualOnOpenOptions,
): Promise<RitualOnOpenResult> {
  const now = options.now ?? new Date()
  const today = formatLocalCalendarDate(now)
  const workspace: RitualWorkspaceState = {
    tasks: [...options.state.tasks],
    daySubfolders: options.state.daySubfolders.map((item) => ({ ...item })),
    weekSubfolders: [...options.state.weekSubfolders],
    dayRitualState: { ...options.state.dayRitualState },
    ritualMeta: { ...options.state.ritualMeta },
  }

  if (!needsRitualForToday(today, workspace.ritualMeta.lastCompletedCalendarDate)) {
    return { completed: true, state: workspace }
  }

  const runners =
    options.runners ?? createDefaultRunners(workspace, now)
  const steps = buildRitualPlan(now)

  await runRitualChain(steps, runners, (step) => {
    options.onStepStart?.(step.label)
  })

  workspace.ritualMeta = { lastCompletedCalendarDate: today }

  return {
    completed: true,
    state: workspace,
  }
}
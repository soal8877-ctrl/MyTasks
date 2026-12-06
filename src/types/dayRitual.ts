/** Состояние недельного цикла дневных подпапок (создание в понедельник, Г7). */
export interface DayRitualState {
  isoWeekKey: string | null
  mondayFoldersCreated: boolean
}

export const EMPTY_DAY_RITUAL_STATE: DayRitualState = {
  isoWeekKey: null,
  mondayFoldersCreated: false,
}
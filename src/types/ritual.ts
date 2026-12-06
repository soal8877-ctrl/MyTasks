/** Локальная календарная дата YYYY-MM-DD, когда ритуал успешно завершён. */
export interface RitualMeta {
  lastCompletedCalendarDate: string | null
}

export const EMPTY_RITUAL_META: RitualMeta = {
  lastCompletedCalendarDate: null,
}
/** Локальная календарная дата YYYY-MM-DD (без времени). */
export function formatLocalCalendarDate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function needsRitualForToday(
  todayCalendarDate: string,
  lastCompletedCalendarDate: string | null,
): boolean {
  return lastCompletedCalendarDate !== todayCalendarDate
}
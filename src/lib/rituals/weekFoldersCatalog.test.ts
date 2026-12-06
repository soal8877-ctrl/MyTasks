import { describe, expect, it } from 'vitest'
import {
  formatWeekSubfolderLabel,
  getActiveWeekFolderMondayIso,
  getMondayOfCalendarWeek,
  getSundayOfCalendarWeek,
  weekSubfolderFromMondayIso,
} from './weekFoldersCatalog'

function localDate(y: number, m: number, d: number): Date {
  return new Date(y, m - 1, d, 9, 0, 0)
}

describe('weekFoldersCatalog', () => {
  it('labels week by Sunday month (example 28 – 03 янв)', () => {
    const monday = localDate(2026, 12, 28)
    const sunday = getSundayOfCalendarWeek(monday)
    expect(formatWeekSubfolderLabel(monday, sunday)).toBe('28 – 03 янв')
  })

  it('active week on Sunday is next Monday', () => {
    expect(getActiveWeekFolderMondayIso(localDate(2026, 12, 6), 0)).toBe('2026-12-07')
  })

  it('active week on Monday is this Monday', () => {
    expect(getActiveWeekFolderMondayIso(localDate(2026, 12, 7), 1)).toBe('2026-12-07')
  })

  it('weekSubfolderFromMondayIso matches example F folder', () => {
    const folder = weekSubfolderFromMondayIso('2026-12-07')
    expect(folder.label).toBe('07 – 13 дек')
    expect(getMondayOfCalendarWeek(localDate(2026, 12, 10)).getDay()).toBe(1)
  })
})
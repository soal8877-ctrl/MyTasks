import type { WeekSubfolder } from '../types/subfolder'
import { weekSubfolderFromMondayIso } from './rituals/weekFoldersCatalog'

/** Стартовый набор для «Позже(неделя)» (`PROJECT.md` пример F). */
export const DEFAULT_WEEK_SUBFOLDER_MONDAYS = [
  '2026-12-07',
  '2026-12-14',
  '2026-12-21',
  '2026-12-28',
] as const

export function defaultWeekSubfolders(): WeekSubfolder[] {
  return DEFAULT_WEEK_SUBFOLDER_MONDAYS.map((monday) => weekSubfolderFromMondayIso(monday))
}

export function getWeekSubfolderLabel(id: string, catalog: WeekSubfolder[]): string {
  return catalog.find((item) => item.id === id)?.label ?? id
}

export function parseWeekSubfolders(raw: unknown): WeekSubfolder[] {
  if (!Array.isArray(raw)) {
    return defaultWeekSubfolders()
  }
  const parsed: WeekSubfolder[] = []
  for (const item of raw) {
    if (typeof item !== 'object' || item === null) {
      continue
    }
    const record = item as Record<string, unknown>
    if (typeof record.id !== 'string' || typeof record.label !== 'string') {
      continue
    }
    parsed.push({ id: record.id, label: record.label })
  }
  if (parsed.length === 0) {
    return defaultWeekSubfolders()
  }
  return parsed
}
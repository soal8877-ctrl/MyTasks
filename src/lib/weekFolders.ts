import type { WeekSubfolder } from '../types/subfolder'

export function getWeekSubfolderLabel(id: string, catalog: WeekSubfolder[]): string {
  return catalog.find((item) => item.id === id)?.label ?? id
}

export function parseWeekSubfolders(raw: unknown): WeekSubfolder[] {
  if (!Array.isArray(raw)) {
    return []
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
  return parsed
}
import {
  DAY_SUBFOLDER_TOMORROW_ID,
  DEFAULT_DAY_SUBFOLDERS,
  type DaySubfolder,
} from '../types/subfolder'

export function defaultDaySubfolders(): DaySubfolder[] {
  return DEFAULT_DAY_SUBFOLDERS.map((item) => ({ ...item }))
}

export function getDaySubfolderLabel(
  id: string,
  catalog: DaySubfolder[],
): string {
  return catalog.find((item) => item.id === id)?.label ?? id
}

export function defaultDayDropSubfolderId(catalog: DaySubfolder[]): string {
  const eternal = catalog.find((item) => item.id === DAY_SUBFOLDER_TOMORROW_ID)
  return eternal?.id ?? catalog[0]?.id ?? DAY_SUBFOLDER_TOMORROW_ID
}

export function parseDaySubfolders(raw: unknown): DaySubfolder[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    return defaultDaySubfolders()
  }
  const parsed: DaySubfolder[] = []
  for (const item of raw) {
    if (typeof item !== 'object' || item === null) {
      continue
    }
    const record = item as Record<string, unknown>
    if (typeof record.id !== 'string' || typeof record.label !== 'string') {
      continue
    }
    parsed.push({
      id: record.id,
      label: record.label,
      eternal: record.eternal === true,
    })
  }
  if (!parsed.some((item) => item.id === DAY_SUBFOLDER_TOMORROW_ID)) {
    return defaultDaySubfolders()
  }
  return parsed
}
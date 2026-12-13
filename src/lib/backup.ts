import type { AppPersistedState } from './storage'
import { parseAppStateFromJson, toPersistedPayload } from './storage'
import { formatLocalCalendarDate } from './rituals/calendar'

export type BackupParseResult =
  | { ok: true; state: AppPersistedState }
  | { ok: false; error: string }

export function backupFileName(forDate: Date = new Date()): string {
  return `mytasks-backup-${formatLocalCalendarDate(forDate)}.json`
}

export function buildBackupFileContent(state: AppPersistedState): string {
  const payload = {
    ...toPersistedPayload(state),
    exportedAt: new Date().toISOString(),
  }
  return JSON.stringify(payload, null, 2)
}

export function parseBackupFileText(text: string): BackupParseResult {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    return { ok: false, error: 'Файл не является корректным JSON.' }
  }

  const state = parseAppStateFromJson(parsed)
  if (!state) {
    return { ok: false, error: 'Неизвестный формат или версия данных MyTasks.' }
  }

  return { ok: true, state }
}

/** Скачивание бэкапа в браузере. */
export function downloadBackup(state: AppPersistedState, forDate: Date = new Date()): void {
  if (typeof document === 'undefined') {
    return
  }

  const blob = new Blob([buildBackupFileContent(state)], {
    type: 'application/json;charset=utf-8',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = backupFileName(forDate)
  link.rel = 'noopener'
  link.click()
  URL.revokeObjectURL(url)
}
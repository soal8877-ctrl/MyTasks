import { defaultDaySubfolders, parseDaySubfolders } from './dayFolders'
import { defaultWeekSubfolders, parseWeekSubfolders } from './weekFolders'
import { DAY_SUBFOLDER_TOMORROW_ID } from '../types/subfolder'
import type { DaySubfolder, WeekSubfolder } from '../types/subfolder'
import { normalizeTaskSection, sectionsWithSubfolders } from '../types/section'
import { EMPTY_DAY_RITUAL_STATE, type DayRitualState } from '../types/dayRitual'
import { EMPTY_RITUAL_META, type RitualMeta } from '../types/ritual'
import { normalizeTaskDescription } from './descriptionDoc'
import { SCHEMA_VERSION, type Task } from '../types/task'

export const STORAGE_KEY = 'mytasks:data'

export interface AppPersistedState {
  tasks: Task[]
  daySubfolders: DaySubfolder[]
  weekSubfolders: WeekSubfolder[]
  ritualMeta: RitualMeta
  dayRitualState: DayRitualState
}

interface MigratedPayload {
  schemaVersion: number
  tasks: Task[]
  daySubfolders: DaySubfolder[]
  weekSubfolders: WeekSubfolder[]
  ritualMeta: RitualMeta
  dayRitualState: DayRitualState
}

function parseDayRitualState(raw: unknown): DayRitualState {
  if (typeof raw !== 'object' || raw === null) {
    return { ...EMPTY_DAY_RITUAL_STATE }
  }
  const record = raw as Record<string, unknown>
  return {
    isoWeekKey: typeof record.isoWeekKey === 'string' ? record.isoWeekKey : null,
    mondayFoldersCreated: record.mondayFoldersCreated === true,
  }
}

function parseRitualMeta(raw: unknown): RitualMeta {
  if (typeof raw !== 'object' || raw === null) {
    return { ...EMPTY_RITUAL_META }
  }
  const record = raw as Record<string, unknown>
  const date = record.lastCompletedCalendarDate
  if (date === null) {
    return { lastCompletedCalendarDate: null }
  }
  if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return { lastCompletedCalendarDate: date }
  }
  return { ...EMPTY_RITUAL_META }
}

function legacySectionToSubfolder(section: string): {
  section: Task['section']
  subfolderId: string | null
} {
  if (section === 'laterTomorrow') {
    return { section: 'laterDay', subfolderId: DAY_SUBFOLDER_TOMORROW_ID }
  }
  const normalized = normalizeTaskSection(section)
  if (normalized === 'laterDay') {
    return { section: 'laterDay', subfolderId: DAY_SUBFOLDER_TOMORROW_ID }
  }
  return { section: normalized, subfolderId: null }
}

function toTask(record: Record<string, unknown>): Task | null {
  if (
    typeof record.id !== 'string' ||
    typeof record.title !== 'string' ||
    (record.status !== 'active' && record.status !== 'done') ||
    typeof record.createdAt !== 'string' ||
    typeof record.updatedAt !== 'string'
  ) {
    return null
  }

  const rawSection = record.section
  let section = normalizeTaskSection(rawSection)
  let subfolderId: string | null =
    typeof record.subfolderId === 'string' ? record.subfolderId : null

  if (rawSection === 'laterTomorrow' || (section === 'laterDay' && subfolderId === null)) {
    section = 'laterDay'
    subfolderId = DAY_SUBFOLDER_TOMORROW_ID
  }

  if (!sectionsWithSubfolders(section)) {
    subfolderId = null
  }

  const { description, descriptionDoc } = normalizeTaskDescription(record)

  return {
    id: record.id,
    title: record.title,
    description,
    descriptionDoc,
    section,
    subfolderId,
    status: record.status,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  }
}

function parseTasks(raw: unknown): Task[] {
  if (!Array.isArray(raw)) {
    return []
  }

  const tasks: Task[] = []
  for (const item of raw) {
    if (typeof item !== 'object' || item === null) {
      continue
    }
    const record = item as Record<string, unknown>
    let task = toTask(record)
    if (!task && typeof record.section === 'string') {
      const mapped = legacySectionToSubfolder(record.section)
      task = toTask({
        ...record,
        section: mapped.section,
        subfolderId: mapped.subfolderId,
      })
    }
    if (task) {
      tasks.push(task)
    }
  }
  return tasks
}

/** Объект для `localStorage` и JSON-бэкапа (без `exportedAt`). */
export function toPersistedPayload(state: AppPersistedState): MigratedPayload {
  return {
    schemaVersion: SCHEMA_VERSION,
    tasks: state.tasks,
    daySubfolders: state.daySubfolders,
    weekSubfolders: state.weekSubfolders,
    ritualMeta: state.ritualMeta,
    dayRitualState: state.dayRitualState,
  }
}

/** Импорт из JSON-бэкапа или сырого payload; `null` при ошибке или неизвестной версии. */
export function parseAppStateFromJson(parsed: unknown): AppPersistedState | null {
  const payload = migratePayload(parsed)
  if (!payload) {
    return null
  }
  return {
    tasks: payload.tasks,
    daySubfolders: payload.daySubfolders,
    weekSubfolders: payload.weekSubfolders,
    ritualMeta: payload.ritualMeta,
    dayRitualState: payload.dayRitualState,
  }
}

function migratePayload(parsed: unknown): MigratedPayload | null {
  if (typeof parsed !== 'object' || parsed === null) {
    return null
  }

  const record = parsed as Record<string, unknown>
  const version =
    typeof record.schemaVersion === 'number' ? record.schemaVersion : 1

  if (version > SCHEMA_VERSION) {
    return null
  }

  if (Array.isArray(parsed)) {
    return {
      schemaVersion: SCHEMA_VERSION,
      tasks: parseTasks(parsed),
      daySubfolders: defaultDaySubfolders(),
      weekSubfolders: defaultWeekSubfolders(),
      ritualMeta: { ...EMPTY_RITUAL_META },
      dayRitualState: { ...EMPTY_DAY_RITUAL_STATE },
    }
  }

  if (!Array.isArray(record.tasks)) {
    return null
  }

  const tasks = parseTasks(record.tasks)
  const daySubfolders =
    version >= 3
      ? parseDaySubfolders(record.daySubfolders)
      : defaultDaySubfolders()
  const weekSubfolders =
    version >= 3 ? parseWeekSubfolders(record.weekSubfolders) : defaultWeekSubfolders()

  const ritualMeta =
    version >= 3 ? parseRitualMeta(record.ritualMeta) : { ...EMPTY_RITUAL_META }
  const dayRitualState =
    version >= 3 ? parseDayRitualState(record.dayRitualState) : { ...EMPTY_DAY_RITUAL_STATE }

  return {
    schemaVersion: SCHEMA_VERSION,
    tasks,
    daySubfolders,
    weekSubfolders,
    ritualMeta,
    dayRitualState,
  }
}

const EMPTY_STATE: AppPersistedState = {
  tasks: [],
  daySubfolders: defaultDaySubfolders(),
  weekSubfolders: defaultWeekSubfolders(),
  ritualMeta: { ...EMPTY_RITUAL_META },
  dayRitualState: { ...EMPTY_DAY_RITUAL_STATE },
}

export function loadAppState(): AppPersistedState {
  if (typeof localStorage === 'undefined') {
    return {
      ...EMPTY_STATE,
      daySubfolders: defaultDaySubfolders(),
      weekSubfolders: defaultWeekSubfolders(),
    }
  }

  const raw = localStorage.getItem(STORAGE_KEY)
  if (raw === null) {
    return {
      ...EMPTY_STATE,
      daySubfolders: defaultDaySubfolders(),
      weekSubfolders: defaultWeekSubfolders(),
    }
  }

  try {
    const parsed: unknown = JSON.parse(raw)
    const payload = migratePayload(parsed)
    if (!payload) {
      return {
        ...EMPTY_STATE,
        daySubfolders: defaultDaySubfolders(),
        weekSubfolders: defaultWeekSubfolders(),
      }
    }
    return {
      tasks: payload.tasks,
      daySubfolders: payload.daySubfolders,
      weekSubfolders: payload.weekSubfolders,
      ritualMeta: payload.ritualMeta,
      dayRitualState: payload.dayRitualState,
    }
  } catch {
    return { ...EMPTY_STATE, daySubfolders: defaultDaySubfolders() }
  }
}

export function saveAppState(state: AppPersistedState): void {
  if (typeof localStorage === 'undefined') {
    return
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(toPersistedPayload(state)))
}

export function loadTasks(): Task[] {
  return loadAppState().tasks
}

export function saveTasks(tasks: Task[]): void {
  const state = loadAppState()
  saveAppState({ ...state, tasks })
}
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { DAY_SUBFOLDER_TOMORROW_ID } from '../types/subfolder'
import { SCHEMA_VERSION, type Task } from '../types/task'
import { defaultDaySubfolders } from './dayFolders'
import { defaultWeekSubfolders } from './weekFolders'
import { EMPTY_DAY_RITUAL_STATE } from '../types/dayRitual'
import { EMPTY_RITUAL_META } from '../types/ritual'
import { STORAGE_KEY, loadAppState, loadTasks, saveAppState, saveTasks } from './storage'

const task: Task = {
  id: '1',
  title: 'Test',
  description: '',
  section: 'inbox',
  subfolderId: null,
  status: 'active',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
}

class MemoryStorage implements Storage {
  private store = new Map<string, string>()

  get length() {
    return this.store.size
  }

  clear(): void {
    this.store.clear()
  }

  getItem(key: string): string | null {
    return this.store.get(key) ?? null
  }

  key(index: number): string | null {
    return [...this.store.keys()][index] ?? null
  }

  removeItem(key: string): void {
    this.store.delete(key)
  }

  setItem(key: string, value: string): void {
    this.store.set(key, value)
  }
}

describe('storage', () => {
  beforeEach(() => {
    const memory = new MemoryStorage()
    vi.stubGlobal('localStorage', memory)
    memory.clear()
  })

  it('returns empty list when nothing stored', () => {
    expect(loadTasks()).toEqual([])
    expect(loadAppState().daySubfolders).toEqual(defaultDaySubfolders())
    expect(loadAppState().weekSubfolders).toEqual(defaultWeekSubfolders())
  })

  it('round-trips v3 state', () => {
    saveAppState({
      tasks: [task],
      daySubfolders: defaultDaySubfolders(),
      weekSubfolders: defaultWeekSubfolders(),
      ritualMeta: { lastCompletedCalendarDate: '2026-12-06' },
      dayRitualState: { ...EMPTY_DAY_RITUAL_STATE },
    })
    const raw = localStorage.getItem(STORAGE_KEY)
    expect(raw).toBeTruthy()
    expect(JSON.parse(raw!).schemaVersion).toBe(SCHEMA_VERSION)
    expect(loadAppState()).toEqual({
      tasks: [task],
      daySubfolders: defaultDaySubfolders(),
      weekSubfolders: defaultWeekSubfolders(),
      ritualMeta: { lastCompletedCalendarDate: '2026-12-06' },
      dayRitualState: { ...EMPTY_DAY_RITUAL_STATE },
    })
  })

  it('saveTasks preserves catalogs', () => {
    saveAppState({
      tasks: [task],
      daySubfolders: defaultDaySubfolders(),
      weekSubfolders: [],
      ritualMeta: { ...EMPTY_RITUAL_META },
      dayRitualState: { ...EMPTY_DAY_RITUAL_STATE },
    })
    saveTasks([task, { ...task, id: '2', title: 'Two' }])
    expect(loadAppState().tasks).toHaveLength(2)
    expect(loadAppState().daySubfolders).toEqual(defaultDaySubfolders())
    expect(loadAppState().weekSubfolders).toEqual(defaultWeekSubfolders())
  })

  it('fills default week subfolders when stored catalog is empty', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        schemaVersion: SCHEMA_VERSION,
        tasks: [],
        daySubfolders: defaultDaySubfolders(),
        weekSubfolders: [],
        ritualMeta: { ...EMPTY_RITUAL_META },
        dayRitualState: { ...EMPTY_DAY_RITUAL_STATE },
      }),
    )
    expect(loadAppState().weekSubfolders.map((f) => f.label)).toEqual([
      '07 – 13 дек',
      '14 – 20 дек',
      '21 – 27 дек',
      '28 – 03 янв',
    ])
  })

  it('returns empty list for corrupted json', () => {
    localStorage.setItem(STORAGE_KEY, '{not json')
    expect(loadTasks()).toEqual([])
  })

  it('migrates legacy array payload', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([task]))
    expect(loadTasks()).toEqual([task])
  })

  it('migrates schema v1 tasks with defaults', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        schemaVersion: 1,
        tasks: [
          {
            id: '1',
            title: 'Legacy',
            status: 'active',
            createdAt: '2026-01-01T00:00:00.000Z',
            updatedAt: '2026-01-01T00:00:00.000Z',
          },
        ],
      }),
    )
    expect(loadTasks()).toEqual([
      {
        ...task,
        title: 'Legacy',
      },
    ])
  })

  it('migrates v2 laterTomorrow to laterDay subfolder', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        schemaVersion: 2,
        tasks: [
          {
            id: 'w',
            title: 'Week task',
            description: '',
            section: 'laterTomorrow',
            status: 'active',
            createdAt: '2026-01-01T00:00:00.000Z',
            updatedAt: '2026-01-01T00:00:00.000Z',
          },
        ],
      }),
    )
    const loaded = loadTasks()[0]
    expect(loaded?.section).toBe('laterDay')
    expect(loaded?.subfolderId).toBe(DAY_SUBFOLDER_TOMORROW_ID)
    expect(loadAppState().daySubfolders).toEqual(defaultDaySubfolders())
  })

  it('drops invalid task entries', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        schemaVersion: SCHEMA_VERSION,
        tasks: [task, { id: 1, title: false }],
        daySubfolders: defaultDaySubfolders(),
        weekSubfolders: [],
        ritualMeta: { ...EMPTY_RITUAL_META },
        dayRitualState: { ...EMPTY_DAY_RITUAL_STATE },
      }),
    )
    expect(loadTasks()).toEqual([task])
    expect(loadAppState().weekSubfolders).toEqual(defaultWeekSubfolders())
  })
})
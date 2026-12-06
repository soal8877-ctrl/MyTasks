import { beforeEach, describe, expect, it, vi } from 'vitest'
import { SCHEMA_VERSION, type Task } from '../types/task'
import { STORAGE_KEY, loadTasks, saveTasks } from './storage'

const task: Task = {
  id: '1',
  title: 'Test',
  description: '',
  section: 'inbox',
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
  })

  it('round-trips tasks with schema version', () => {
    saveTasks([task])
    const raw = localStorage.getItem(STORAGE_KEY)
    expect(raw).toBeTruthy()
    expect(JSON.parse(raw!)).toEqual({
      schemaVersion: SCHEMA_VERSION,
      tasks: [task],
    })
    expect(loadTasks()).toEqual([task])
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

  it('drops invalid task entries', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        schemaVersion: SCHEMA_VERSION,
        tasks: [task, { id: 1, title: false }],
      }),
    )
    expect(loadTasks()).toEqual([task])
  })
})
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import {
  createTask,
  deleteTask,
  toggleTaskStatus,
  updateTaskSection,
  updateTaskTitle,
} from './tasks'
import type { Task } from '../types/task'

const fixedNow = '2026-01-01T12:00:00.000Z'
const taskId = '11111111-1111-4111-8111-111111111111'

function sampleTask(overrides: Partial<Task> = {}): Task {
  return {
    id: taskId,
    title: 'Buy milk',
    description: '',
    section: 'inbox',
    status: 'active',
    createdAt: fixedNow,
    updatedAt: fixedNow,
    ...overrides,
  }
}

describe('createTask', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(fixedNow))
    vi.stubGlobal('crypto', { randomUUID: () => taskId })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('creates an active task with trimmed title', () => {
    const task = createTask('  New task  ')
    expect(task).toEqual({
      id: taskId,
      title: 'New task',
      description: '',
      section: 'inbox',
      status: 'active',
      createdAt: fixedNow,
      updatedAt: fixedNow,
    })
  })

  it('returns null for empty title', () => {
    expect(createTask('')).toBeNull()
    expect(createTask('   ')).toBeNull()
  })
})

describe('updateTaskTitle', () => {
  it('updates title and leaves other tasks unchanged', () => {
    const other = sampleTask({ id: 'other-id', title: 'Other' })
    const tasks = [sampleTask(), other]
    const next = updateTaskTitle(tasks, taskId, '  Updated  ')
    expect(next[0]?.title).toBe('Updated')
    expect(next[1]).toBe(other)
  })

  it('ignores empty title', () => {
    const tasks = [sampleTask()]
    expect(updateTaskTitle(tasks, taskId, '  ')).toBe(tasks)
  })
})

describe('toggleTaskStatus', () => {
  it('switches active to done and back', () => {
    const tasks = [sampleTask()]
    const done = toggleTaskStatus(tasks, taskId)
    expect(done[0]?.status).toBe('done')
    const active = toggleTaskStatus(done, taskId)
    expect(active[0]?.status).toBe('active')
  })
})

describe('updateTaskSection', () => {
  it('changes section and leaves other tasks unchanged', () => {
    const tasks = [sampleTask(), sampleTask({ id: 'other', section: 'laterWeek' })]
    const next = updateTaskSection(tasks, taskId, 'laterMonth')
    expect(next[0]?.section).toBe('laterMonth')
    expect(next[1]?.section).toBe('laterWeek')
  })

  it('does not update updatedAt when section is the same', () => {
    const tasks = [sampleTask({ section: 'inbox' })]
    expect(updateTaskSection(tasks, taskId, 'inbox')).toBe(tasks)
  })
})

describe('deleteTask', () => {
  it('removes task by id', () => {
    const tasks = [sampleTask(), sampleTask({ id: 'keep' })]
    const next = deleteTask(tasks, taskId)
    expect(next).toHaveLength(1)
    expect(next[0]?.id).toBe('keep')
  })
})
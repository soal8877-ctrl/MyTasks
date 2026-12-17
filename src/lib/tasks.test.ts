import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import {
  createTask,
  deleteTask,
  toggleTaskStatus,
  updateTaskLocation,
  updateTaskTitle,
} from './tasks'
import { daySubfolderLocation, flatLocation } from '../types/location'
import { DEFAULT_TASK_DESCRIPTION_FIELDS } from './taskDefaults'
import type { Task } from '../types/task'
import { DAY_SUBFOLDER_TOMORROW_ID } from '../types/subfolder'

const fixedNow = '2026-01-01T12:00:00.000Z'
const taskId = '11111111-1111-4111-8111-111111111111'

function sampleTask(overrides: Partial<Task> = {}): Task {
  return {
    id: taskId,
    title: 'Buy milk',
    ...DEFAULT_TASK_DESCRIPTION_FIELDS,
    section: 'inbox',
    subfolderId: null,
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
      descriptionDoc: { type: 'doc', content: [{ type: 'paragraph' }] },
      section: 'inbox',
      subfolderId: null,
      status: 'active',
      createdAt: fixedNow,
      updatedAt: fixedNow,
    })
  })

  it('creates task in today', () => {
    const task = createTask('Today', flatLocation('today'))
    expect(task?.section).toBe('today')
    expect(task?.subfolderId).toBeNull()
  })

  it('assigns default day subfolder for laterDay', () => {
    const task = createTask('Later', daySubfolderLocation(DAY_SUBFOLDER_TOMORROW_ID))
    expect(task?.section).toBe('laterDay')
    expect(task?.subfolderId).toBe(DAY_SUBFOLDER_TOMORROW_ID)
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

describe('updateTaskLocation', () => {
  it('changes section and clears subfolder for today', () => {
    const tasks = [
      sampleTask(),
      sampleTask({
        id: 'other',
        section: 'laterDay',
        subfolderId: DAY_SUBFOLDER_TOMORROW_ID,
      }),
    ]
    const next = updateTaskLocation(tasks, taskId, flatLocation('today'))
    expect(next[0]?.section).toBe('today')
    expect(next[0]?.subfolderId).toBeNull()
  })

  it('moves to day subfolder', () => {
    const tasks = [sampleTask()]
    const next = updateTaskLocation(
      tasks,
      taskId,
      daySubfolderLocation(DAY_SUBFOLDER_TOMORROW_ID),
    )
    expect(next[0]?.section).toBe('laterDay')
    expect(next[0]?.subfolderId).toBe(DAY_SUBFOLDER_TOMORROW_ID)
  })

  it('does not update when location is the same', () => {
    const tasks = [sampleTask({ section: 'inbox', subfolderId: null })]
    expect(updateTaskLocation(tasks, taskId, flatLocation('inbox'))).toBe(tasks)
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
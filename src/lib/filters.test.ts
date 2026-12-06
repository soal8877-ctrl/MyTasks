import { describe, expect, it } from 'vitest'
import type { Task } from '../types/task'
import { countTasks, filterTasks, filterTasksBySection } from './filters'

const tasks: Task[] = [
  {
    id: '1',
    title: 'A',
    description: '',
    section: 'inbox',
    status: 'active',
    createdAt: '',
    updatedAt: '',
  },
  {
    id: '2',
    title: 'B',
    description: 'Note',
    section: 'tomorrow',
    status: 'done',
    createdAt: '',
    updatedAt: '',
  },
]

describe('filterTasks', () => {
  it('returns all tasks', () => {
    expect(filterTasks(tasks, 'all')).toHaveLength(2)
  })

  it('filters active and done', () => {
    expect(filterTasks(tasks, 'active')).toEqual([tasks[0]])
    expect(filterTasks(tasks, 'done')).toEqual([tasks[1]])
  })
})

describe('countTasks', () => {
  it('counts by status', () => {
    expect(countTasks(tasks)).toEqual({ active: 1, done: 1 })
  })
})

describe('filterTasksBySection', () => {
  it('filters by section', () => {
    expect(filterTasksBySection(tasks, 'inbox')).toEqual([tasks[0]])
    expect(filterTasksBySection(tasks, 'tomorrow')).toEqual([tasks[1]])
  })
})
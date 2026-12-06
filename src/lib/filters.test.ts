import { describe, expect, it } from 'vitest'
import type { Task } from '../types/task'
import { filterTasksBySection } from './filters'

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
    section: 'laterTomorrow',
    status: 'done',
    createdAt: '',
    updatedAt: '',
  },
]

describe('filterTasksBySection', () => {
  it('filters by section', () => {
    expect(filterTasksBySection(tasks, 'inbox')).toEqual([tasks[0]])
    expect(filterTasksBySection(tasks, 'laterTomorrow')).toEqual([tasks[1]])
  })
})
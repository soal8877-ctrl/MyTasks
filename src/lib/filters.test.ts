import { describe, expect, it } from 'vitest'
import { daySubfolderLocation, flatLocation } from '../types/location'
import type { Task } from '../types/task'
import { DAY_SUBFOLDER_TOMORROW_ID } from '../types/subfolder'
import { DEFAULT_TASK_DESCRIPTION_FIELDS } from './taskDefaults'
import { filterTasksByLocation } from './filters'

const tasks: Task[] = [
  {
    id: '1',
    title: 'A',
    ...DEFAULT_TASK_DESCRIPTION_FIELDS,
    section: 'inbox',
    subfolderId: null,
    status: 'active',
    createdAt: '',
    updatedAt: '',
  },
  {
    id: '2',
    title: 'B',
    ...DEFAULT_TASK_DESCRIPTION_FIELDS,
    section: 'today',
    subfolderId: null,
    status: 'active',
    createdAt: '',
    updatedAt: '',
  },
  {
    id: '3',
    title: 'C',
    ...DEFAULT_TASK_DESCRIPTION_FIELDS,
    section: 'laterDay',
    subfolderId: DAY_SUBFOLDER_TOMORROW_ID,
    status: 'done',
    createdAt: '',
    updatedAt: '',
  },
]

describe('filterTasksByLocation', () => {
  it('filters flat sections', () => {
    expect(filterTasksByLocation(tasks, flatLocation('inbox'))).toEqual([tasks[0]])
    expect(filterTasksByLocation(tasks, flatLocation('today'))).toEqual([tasks[1]])
  })

  it('filters day subfolder', () => {
    expect(
      filterTasksByLocation(tasks, daySubfolderLocation(DAY_SUBFOLDER_TOMORROW_ID)),
    ).toEqual([tasks[2]])
    expect(filterTasksByLocation(tasks, flatLocation('laterWeek'))).toEqual([])
  })
})
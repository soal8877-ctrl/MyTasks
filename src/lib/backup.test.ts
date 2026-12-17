import { describe, expect, it } from 'vitest'
import { DAY_SUBFOLDER_TOMORROW_ID } from '../types/subfolder'
import { SCHEMA_VERSION, type Task } from '../types/task'
import { defaultDaySubfolders } from './dayFolders'
import { EMPTY_DAY_RITUAL_STATE } from '../types/dayRitual'
import { EMPTY_RITUAL_META } from '../types/ritual'
import { defaultWeekSubfolders } from './weekFolders'
import type { AppPersistedState } from './storage'
import { toPersistedPayload } from './storage'
import {
  backupFileName,
  buildBackupFileContent,
  parseBackupFileText,
} from './backup'

const sampleState: AppPersistedState = {
  tasks: [
    {
      id: '1',
      title: 'One',
      description: 'd',
      descriptionDoc: {
        type: 'doc',
        content: [{ type: 'paragraph', content: [{ type: 'text', text: 'd' }] }],
      },
      section: 'inbox',
      subfolderId: null,
      status: 'active',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    },
  ],
  daySubfolders: defaultDaySubfolders(),
  weekSubfolders: defaultWeekSubfolders(),
  ritualMeta: { lastCompletedCalendarDate: '2026-12-06' },
  dayRitualState: { ...EMPTY_DAY_RITUAL_STATE },
}

describe('backup', () => {
  it('round-trips export content through import', () => {
    const json = buildBackupFileContent(sampleState)
    const result = parseBackupFileText(json)
    expect(result.ok).toBe(true)
    if (!result.ok) {
      return
    }
    expect(result.state).toEqual(sampleState)
  })

  it('rejects invalid JSON', () => {
    expect(parseBackupFileText('{').ok).toBe(false)
  })

  it('rejects payload above schema version', () => {
    const bad = JSON.stringify({ ...toPersistedPayload(sampleState), schemaVersion: 999 })
    expect(parseBackupFileText(bad).ok).toBe(false)
  })

  it('migrates v2 laterTomorrow from backup file', () => {
    const legacy = JSON.stringify({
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
    })
    const result = parseBackupFileText(legacy)
    expect(result.ok).toBe(true)
    if (!result.ok) {
      return
    }
    const task = result.state.tasks[0] as Task
    expect(task.section).toBe('laterDay')
    expect(task.subfolderId).toBe(DAY_SUBFOLDER_TOMORROW_ID)
  })

  it('backup file name includes calendar date', () => {
    expect(backupFileName(new Date(2026, 11, 12, 12, 0, 0))).toBe(
      'mytasks-backup-2026-12-12.json',
    )
  })

  it('export payload includes schema version', () => {
    const parsed = JSON.parse(buildBackupFileContent(sampleState)) as Record<string, unknown>
    expect(parsed.schemaVersion).toBe(SCHEMA_VERSION)
    expect(typeof parsed.exportedAt).toBe('string')
    expect(parsed.ritualMeta).toEqual(sampleState.ritualMeta)
    expect(parsed.dayRitualState).toEqual(EMPTY_DAY_RITUAL_STATE)
  })
})
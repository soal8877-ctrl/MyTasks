import { describe, expect, it } from 'vitest'
import { EMPTY_DAY_RITUAL_STATE } from '../../types/dayRitual'
import { DAY_SUBFOLDER_TOMORROW_ID } from '../../types/subfolder'
import { DEFAULT_TASK_DESCRIPTION_FIELDS } from '../taskDefaults'
import type { Task } from '../../types/task'
import { buildMondayCatalog, catalogOnlyTomorrow, DAY_THU_ID, DAY_WED_ID, DAY_FRI_ID } from './dayFoldersCatalog'
import { runDayRitual } from './dayRitual'
import { defaultDaySubfolders } from '../dayFolders'

function localDate(y: number, m: number, d: number): Date {
  return new Date(y, m - 1, d, 9, 0, 0)
}

function dayTask(id: string, subfolderId: string, title = id): Task {
  return {
    id,
    title,
    ...DEFAULT_TASK_DESCRIPTION_FIELDS,
    section: 'laterDay',
    subfolderId,
    status: 'active',
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
  }
}

describe('runDayRitual', () => {
  it('example A: Sunday moves tomorrow to today', () => {
    const tasks = [dayTask('a', DAY_SUBFOLDER_TOMORROW_ID)]
    const result = runDayRitual({
      tasks,
      daySubfolders: defaultDaySubfolders(),
      dayRitualState: { ...EMPTY_DAY_RITUAL_STATE },
      today: localDate(2026, 12, 6),
      lastCompletedCalendarDate: '2026-12-05',
    })
    expect(result.tasks.filter((t) => t.section === 'today')).toHaveLength(1)
    expect(result.daySubfolders).toEqual(catalogOnlyTomorrow())
  })

  it('example B: Monday creates weekday folders', () => {
    const result = runDayRitual({
      tasks: [dayTask('a', DAY_SUBFOLDER_TOMORROW_ID)],
      daySubfolders: catalogOnlyTomorrow(),
      dayRitualState: { ...EMPTY_DAY_RITUAL_STATE },
      today: localDate(2026, 12, 7),
      lastCompletedCalendarDate: '2026-12-06',
    })
    expect(result.daySubfolders).toEqual(buildMondayCatalog())
    expect(result.dayRitualState.mondayFoldersCreated).toBe(true)
    expect(result.tasks.filter((t) => t.section === 'today')).toHaveLength(1)
  })

  it('example C: Thursday catch-up after missed Tue/Wed', () => {
    const tasks = [
      dayTask('sr', DAY_WED_ID),
      dayTask('cht', DAY_THU_ID),
      dayTask('pt', DAY_FRI_ID),
      dayTask('z', DAY_SUBFOLDER_TOMORROW_ID),
    ]
    const result = runDayRitual({
      tasks,
      daySubfolders: buildMondayCatalog(),
      dayRitualState: {
        isoWeekKey: '2026-W49',
        mondayFoldersCreated: true,
      },
      today: localDate(2026, 12, 10),
      lastCompletedCalendarDate: '2026-12-07',
    })
    const todayIds = result.tasks.filter((t) => t.section === 'today').map((t) => t.id)
    expect(todayIds).toContain('sr')
    expect(todayIds).toContain('cht')
    expect(todayIds).toContain('z')
    expect(result.tasks.find((t) => t.id === 'pt')?.subfolderId).toBe(
      DAY_SUBFOLDER_TOMORROW_ID,
    )
    expect(result.daySubfolders.some((f) => f.id === DAY_FRI_ID)).toBe(false)
    expect(result.daySubfolders.some((f) => f.id === DAY_WED_ID)).toBe(false)
    expect(result.daySubfolders.some((f) => f.id === DAY_THU_ID)).toBe(false)
  })

  it('example D: Tuesday without Monday does not create weekday folders', () => {
    const result = runDayRitual({
      tasks: [dayTask('z', DAY_SUBFOLDER_TOMORROW_ID)],
      daySubfolders: catalogOnlyTomorrow(),
      dayRitualState: { isoWeekKey: null, mondayFoldersCreated: false },
      today: localDate(2026, 12, 8),
      lastCompletedCalendarDate: '2026-12-06',
    })
    expect(result.daySubfolders).toEqual(catalogOnlyTomorrow())
    expect(result.dayRitualState.mondayFoldersCreated).toBe(false)
    expect(result.tasks.filter((t) => t.section === 'today')).toHaveLength(1)
  })
})
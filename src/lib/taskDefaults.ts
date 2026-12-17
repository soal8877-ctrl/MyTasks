import { EMPTY_DESCRIPTION_DOC } from './descriptionDoc'

/** Поля описания по умолчанию для новых задач и тестов. */
export const DEFAULT_TASK_DESCRIPTION_FIELDS = {
  description: '',
  descriptionDoc: EMPTY_DESCRIPTION_DOC,
} as const
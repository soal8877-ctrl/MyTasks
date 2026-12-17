import { describe, expect, it } from 'vitest'
import {
  descriptionDocFromPlainText,
  normalizeTaskDescription,
  plainTextFromDescriptionDoc,
} from './descriptionDoc'

describe('descriptionDoc', () => {
  it('round-trips plain paragraphs', () => {
    const text = 'first\nsecond'
    const doc = descriptionDocFromPlainText(text)
    expect(plainTextFromDescriptionDoc(doc)).toBe(text)
  })

  it('migrates v5 spoiler fields into spoiler node', () => {
    const result = normalizeTaskDescription({
      description: 'hidden body',
      spoilerExpanded: false,
    })
    expect(result.descriptionDoc.content?.[0]?.type).toBe('spoiler')
    expect(result.descriptionDoc.content?.[0]?.attrs?.open).toBe(false)
    expect(result.description).toContain('hidden body')
  })
})
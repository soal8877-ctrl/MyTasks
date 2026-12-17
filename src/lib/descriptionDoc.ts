import type { JSONContent } from '@tiptap/core'
import { DEFAULT_SPOILER_TITLE } from './tiptap/spoilerExtension'
import { plainTextFromLegacyDescriptionDoc } from './spoilerMigration'

export const EMPTY_DESCRIPTION_DOC: JSONContent = {
  type: 'doc',
  content: [],
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

export function isValidDescriptionDoc(value: unknown): value is JSONContent {
  if (!isRecord(value)) {
    return false
  }
  return value.type === 'doc' && (value.content === undefined || Array.isArray(value.content))
}

function docHasSpoilerNodes(doc: JSONContent): boolean {
  function walk(node: JSONContent): boolean {
    if (node.type === 'spoiler') {
      return true
    }
    return (node.content ?? []).some(walk)
  }
  return (doc.content ?? []).some(walk)
}

export function plainTextFromDescriptionDoc(doc: JSONContent): string {
  const lines: string[] = []

  function textFromInline(nodes: JSONContent[] | undefined): string {
    let chunk = ''
    for (const node of nodes ?? []) {
      if (node.type === 'text') {
        chunk += node.text ?? ''
      } else {
        chunk += textFromInline(node.content)
      }
    }
    return chunk
  }

  function walk(node: JSONContent) {
    if (node.type === 'paragraph' || node.type === 'spoilerTitle') {
      const line = textFromInline(node.content)
      if (line || node.type === 'paragraph') {
        lines.push(line)
      }
      return
    }
    if (node.type === 'spoilerBody') {
      for (const child of node.content ?? []) {
        walk(child)
      }
      return
    }
    for (const child of node.content ?? []) {
      walk(child)
    }
  }

  for (const node of doc.content ?? []) {
    walk(node)
  }

  return lines.join('\n').replace(/\n+$/u, '')
}

export function descriptionDocFromPlainText(text: string): JSONContent {
  if (!text) {
    return { ...EMPTY_DESCRIPTION_DOC, content: [] }
  }
  const content: JSONContent[] = text.split('\n').map((line) => ({
    type: 'paragraph',
    content: line ? [{ type: 'text', text: line }] : [],
  }))
  return { type: 'doc', content }
}

function descriptionDocFromV5Spoiler(text: string, spoilerExpanded: boolean): JSONContent {
  if (!text) {
    return { type: 'doc', content: [] }
  }
  return {
    type: 'doc',
    content: [
      {
        type: 'spoiler',
        attrs: { open: spoilerExpanded },
        content: [
          {
            type: 'spoilerTitle',
            content: [{ type: 'text', text: DEFAULT_SPOILER_TITLE }],
          },
          {
            type: 'spoilerBody',
            content: descriptionDocFromPlainText(text).content ?? [],
          },
        ],
      },
    ],
  }
}

export function normalizeTaskDescription(record: Record<string, unknown>): {
  description: string
  descriptionDoc: JSONContent
} {
  const rawDoc = record.descriptionDoc
  if (isValidDescriptionDoc(rawDoc) && docHasSpoilerNodes(rawDoc)) {
    return {
      descriptionDoc: rawDoc,
      description: plainTextFromDescriptionDoc(rawDoc),
    }
  }

  if (isValidDescriptionDoc(rawDoc)) {
    return {
      descriptionDoc: rawDoc,
      description: plainTextFromDescriptionDoc(rawDoc),
    }
  }

  if (rawDoc !== undefined) {
    const legacy = plainTextFromLegacyDescriptionDoc(rawDoc)
    if (legacy) {
      const doc = descriptionDocFromPlainText(legacy)
      return { descriptionDoc: doc, description: plainTextFromDescriptionDoc(doc) }
    }
  }

  const description = typeof record.description === 'string' ? record.description : ''
  const spoilerExpanded = record.spoilerExpanded === true

  if (record.spoilerExpanded !== undefined) {
    const fromV5 = descriptionDocFromV5Spoiler(description, spoilerExpanded)
    return {
      descriptionDoc: fromV5,
      description: plainTextFromDescriptionDoc(fromV5),
    }
  }

  const doc = descriptionDocFromPlainText(description)
  return {
    descriptionDoc: doc,
    description: plainTextFromDescriptionDoc(doc),
  }
}

export function emptyDescriptionDocForNewTask(): JSONContent {
  return { type: 'doc', content: [{ type: 'paragraph' }] }
}
/** Извлечь plain text из legacy TipTap v4 `descriptionDoc` при миграции. */
export function plainTextFromLegacyDescriptionDoc(raw: unknown): string {
  if (typeof raw !== 'object' || raw === null) {
    return ''
  }
  const doc = raw as { content?: unknown[] }
  const lines: string[] = []

  function textFromInline(nodes: unknown[] | undefined): string {
    let chunk = ''
    for (const node of nodes ?? []) {
      if (typeof node !== 'object' || node === null) {
        continue
      }
      const record = node as { type?: string; text?: string; content?: unknown[] }
      if (record.type === 'text') {
        chunk += record.text ?? ''
      } else {
        chunk += textFromInline(record.content)
      }
    }
    return chunk
  }

  function walkBlock(node: unknown) {
    if (typeof node !== 'object' || node === null) {
      return
    }
    const record = node as { type?: string; content?: unknown[] }
    if (record.type === 'paragraph' || record.type === 'detailsSummary') {
      lines.push(textFromInline(record.content))
      return
    }
    for (const child of record.content ?? []) {
      walkBlock(child)
    }
  }

  for (const node of doc.content ?? []) {
    walkBlock(node)
  }

  return lines.join('\n').replace(/\n+$/u, '')
}
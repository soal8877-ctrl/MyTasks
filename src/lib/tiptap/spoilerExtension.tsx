import { Node, mergeAttributes } from '@tiptap/core'
import type { Editor } from '@tiptap/core'
import {
  NodeViewContent,
  NodeViewWrapper,
  ReactNodeViewRenderer,
  type NodeViewProps,
} from '@tiptap/react'
import { useEffect, useReducer } from 'react'

export const DEFAULT_SPOILER_TITLE = 'Скрытая информация'

function findSpoilerAncestor(editor: Editor, getPos: () => number | undefined) {
  const pos = getPos()
  if (pos === undefined) {
    return null
  }
  const $pos = editor.state.doc.resolve(pos)
  if ($pos.parent.type.name === 'spoiler') {
    return { pos: $pos.before($pos.depth), node: $pos.parent }
  }
  for (let depth = $pos.depth; depth > 0; depth -= 1) {
    if ($pos.node(depth).type.name === 'spoiler') {
      return { pos: $pos.before(depth), node: $pos.node(depth) }
    }
  }
  return null
}

function toggleSpoilerOpen(editor: Editor, getPos: () => number | undefined) {
  const parent = findSpoilerAncestor(editor, getPos)
  if (!parent) {
    return false
  }
  const nextOpen = parent.node.attrs.open !== true
  const transaction = editor.state.tr.setNodeMarkup(parent.pos, undefined, {
    ...parent.node.attrs,
    open: nextOpen,
  })
  editor.view.dispatch(transaction)
  return true
}

function focusSpoilerBody(editor: Editor, spoilerPos: number) {
  const spoiler = editor.state.doc.nodeAt(spoilerPos)
  if (!spoiler) {
    return false
  }
  let offset = spoilerPos + 1
  for (let index = 0; index < spoiler.childCount; index += 1) {
    const child = spoiler.child(index)
    if (child.type.name === 'spoilerBody') {
      const inner = offset + 1
      editor.commands.focus()
      editor.commands.setTextSelection(inner + 1)
      return true
    }
    offset += child.nodeSize
  }
  return false
}

function SpoilerBlockView({ node }: NodeViewProps) {
  const open = node.attrs.open === true
  return (
    <NodeViewWrapper
      className="spoiler-block"
      data-spoiler=""
      data-open={open ? 'true' : 'false'}
    >
      <NodeViewContent className="spoiler-block__inner" />
    </NodeViewWrapper>
  )
}

function SpoilerTitleView({ editor, getPos, node }: NodeViewProps) {
  const [, refresh] = useReducer((value: number) => value + 1, 0)

  useEffect(() => {
    const onTransaction = () => refresh()
    editor.on('transaction', onTransaction)
    return () => {
      editor.off('transaction', onTransaction)
    }
  }, [editor])

  const parent = findSpoilerAncestor(editor, getPos)
  const open = parent?.node.attrs.open === true

  function stopToggleEvent(event: React.SyntheticEvent) {
    event.preventDefault()
    event.stopPropagation()
  }

  function handleArrowToggle(event: React.SyntheticEvent) {
    stopToggleEvent(event)
    toggleSpoilerOpen(editor, getPos)
  }

  function focusTitleForEdit(pos: number) {
    const caret = Math.max(pos + 1, pos + node.nodeSize - 1)
    editor.chain().focus().setTextSelection(caret).run()
  }

  /** Заголовок — только редактирование; открыть/закрыть — только стрелка ▶. */
  function handleTitleMouseDown(event: React.MouseEvent) {
    if (event.button !== 0) {
      return
    }
    const pos = getPos()
    if (pos === undefined) {
      return
    }

    const { from, to } = editor.state.selection
    const inTitle = from >= pos && to <= pos + node.nodeSize
    if (inTitle && editor.isFocused) {
      return
    }

    event.preventDefault()
    event.stopPropagation()

    const parentInfo = findSpoilerAncestor(editor, getPos)
    if (!parentInfo) {
      return
    }

    const ensureOpenThenEdit = () => {
      requestAnimationFrame(() => focusTitleForEdit(pos))
    }

    if (parentInfo.node.attrs.open !== true) {
      editor.view.dispatch(
        editor.state.tr.setNodeMarkup(parentInfo.pos, undefined, {
          ...parentInfo.node.attrs,
          open: true,
        }),
      )
      ensureOpenThenEdit()
      return
    }

    focusTitleForEdit(pos)
  }

  return (
    <NodeViewWrapper
      className="spoiler-title-row"
      data-spoiler-title=""
      data-spoiler-open={open ? 'true' : 'false'}
    >
      <button
        type="button"
        className={`spoiler-title-row__arrow${open ? ' spoiler-title-row__arrow--open' : ''}`}
        aria-expanded={open}
        aria-label={open ? 'Свернуть спойлер' : 'Развернуть спойлер'}
        title="Свернуть или развернуть спойлер"
        onPointerDown={handleArrowToggle}
      >
        ▶
      </button>
      <div
        className="spoiler-title-row__text-hit"
        title="Клик — редактировать заголовок (открывает спойлер, если он свёрнут)"
        onMouseDown={handleTitleMouseDown}
      >
        <NodeViewContent as="div" className="spoiler-title-row__text" />
      </div>
    </NodeViewWrapper>
  )
}

export const SpoilerTitle = Node.create({
  name: 'spoilerTitle',
  content: 'inline*',
  defining: true,
  isolating: true,
  addKeyboardShortcuts() {
    return {
      Enter: ({ editor }) => {
        const { $from } = editor.state.selection
        if ($from.parent.type.name !== 'spoilerTitle') {
          return false
        }
        const spoilerPos = $from.before($from.depth - 1)
        const spoiler = editor.state.doc.nodeAt(spoilerPos)
        if (!spoiler || spoiler.type.name !== 'spoiler') {
          return false
        }
        if (!spoiler.attrs.open) {
          editor.view.dispatch(
            editor.state.tr.setNodeMarkup(spoilerPos, undefined, {
              ...spoiler.attrs,
              open: true,
            }),
          )
        }
        return focusSpoilerBody(editor, spoilerPos)
      },
    }
  },
  parseHTML() {
    return [{ tag: 'div[data-spoiler-title]' }]
  },
  renderHTML({ HTMLAttributes }) {
    return [
      'div',
      mergeAttributes(HTMLAttributes, { 'data-spoiler-title': '', class: 'spoiler-title-row' }),
      0,
    ]
  },
  addNodeView() {
    return ReactNodeViewRenderer(SpoilerTitleView)
  },
})

export const SpoilerBody = Node.create({
  name: 'spoilerBody',
  content: 'block+',
  defining: true,
  parseHTML() {
    return [{ tag: 'div[data-spoiler-body]' }]
  },
  renderHTML({ HTMLAttributes }) {
    return [
      'div',
      mergeAttributes(HTMLAttributes, {
        'data-spoiler-body': '',
        class: 'spoiler-body',
      }),
      0,
    ]
  },
})

export function createDefaultSpoilerNode() {
  return {
    type: 'spoiler',
    attrs: { open: true },
    content: [
      {
        type: 'spoilerTitle',
        content: [{ type: 'text', text: DEFAULT_SPOILER_TITLE }],
      },
      {
        type: 'spoilerBody',
        content: [{ type: 'paragraph' }],
      },
    ],
  }
}

export const Spoiler = Node.create({
  name: 'spoiler',
  group: 'block',
  content: 'spoilerTitle spoilerBody',
  defining: true,
  isolating: true,
  addAttributes() {
    return {
      open: {
        default: false,
        parseHTML: (element) => element.getAttribute('data-open') === 'true',
        renderHTML: (attributes) => ({
          'data-open': attributes.open ? 'true' : 'false',
        }),
      },
    }
  },
  parseHTML() {
    return [{ tag: 'div[data-spoiler]' }]
  },
  renderHTML({ HTMLAttributes }) {
    return [
      'div',
      mergeAttributes(HTMLAttributes, {
        'data-spoiler': '',
        class: 'spoiler-block',
      }),
      0,
    ]
  },
  addNodeView() {
    return ReactNodeViewRenderer(SpoilerBlockView)
  },
  addCommands() {
    return {
      insertSpoiler:
        () =>
        ({ chain }) =>
          chain().focus().insertContent(createDefaultSpoilerNode()).run(),
    }
  },
  addKeyboardShortcuts() {
    return {
      'Mod-Shift-s': () => this.editor.commands.insertSpoiler(),
      Backspace: ({ editor }) => {
        const { empty, $from } = editor.state.selection
        if (!empty || $from.parent.type.name !== 'spoilerTitle' || $from.parentOffset !== 0) {
          return false
        }
        const spoilerPos = $from.before($from.depth - 1)
        const spoiler = editor.state.doc.nodeAt(spoilerPos)
        if (!spoiler || spoiler.type.name !== 'spoiler') {
          return false
        }
        return editor.commands.deleteRange({
          from: spoilerPos,
          to: spoilerPos + spoiler.nodeSize,
        })
      },
    }
  },
})

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    spoiler: {
      insertSpoiler: () => ReturnType
    }
  }
}
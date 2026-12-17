import type { JSONContent } from '@tiptap/core'
import Placeholder from '@tiptap/extension-placeholder'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { useEffect, useRef } from 'react'
import { EMPTY_DESCRIPTION_DOC } from '../lib/descriptionDoc'
import { Spoiler, SpoilerBody, SpoilerTitle } from '../lib/tiptap/spoilerExtension'

const SAVE_DEBOUNCE_MS = 400

const editorExtensions = [
  StarterKit.configure({
    heading: false,
    blockquote: false,
    codeBlock: false,
    horizontalRule: false,
    bulletList: false,
    orderedList: false,
    listItem: false,
    listKeymap: false,
  }),
  Placeholder.configure({
    placeholder: 'Добавьте описание…',
    emptyEditorClass: 'is-editor-empty',
  }),
  SpoilerTitle,
  SpoilerBody,
  Spoiler,
]

interface TaskDescriptionEditorInnerProps {
  taskId: string
  descriptionDoc: JSONContent
  onChange: (taskId: string, doc: JSONContent, plainText: string) => void
}

function TaskDescriptionEditorInner({
  taskId,
  descriptionDoc,
  onChange,
}: TaskDescriptionEditorInnerProps) {
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const taskIdRef = useRef(taskId)
  taskIdRef.current = taskId

  const editor = useEditor({
    extensions: editorExtensions,
    content: descriptionDoc ?? EMPTY_DESCRIPTION_DOC,
    editorProps: {
      attributes: {
        class: 'task-description__prosemirror',
        'aria-label': 'Описание задачи',
      },
    },
    onUpdate: ({ editor: instance }) => {
      const id = taskIdRef.current
      if (saveTimerRef.current !== null) {
        clearTimeout(saveTimerRef.current)
      }
      saveTimerRef.current = setTimeout(() => {
        onChange(id, instance.getJSON(), instance.getText())
      }, SAVE_DEBOUNCE_MS)
    },
  })

  useEffect(() => {
    return () => {
      if (saveTimerRef.current !== null) {
        clearTimeout(saveTimerRef.current)
      }
    }
  }, [])

  if (!editor) {
    return (
      <div className="task-description__field task-description__field--loading">
        Загрузка редактора…
      </div>
    )
  }

  return (
    <div className="task-description__field">
      <div className="task-description__toolbar">
        <button
          type="button"
          className="task-description__toolbar-btn"
          title="Добавить спойлер"
          onClick={() => editor.chain().focus().insertSpoiler().run()}
        >
          <span className="task-description__toolbar-icon" aria-hidden="true">
            ▶
          </span>
          Добавить спойлер
        </button>
      </div>
      <EditorContent editor={editor} className="task-description__editor-content" />
    </div>
  )
}

interface TaskDescriptionEditorProps {
  task: { id: string; descriptionDoc: JSONContent } | null
  onChange: (taskId: string, doc: JSONContent, plainText: string) => void
}

export function TaskDescriptionEditor({ task, onChange }: TaskDescriptionEditorProps) {
  if (task === null) {
    return (
      <div
        className="task-description__field task-description__field--disabled"
        aria-disabled="true"
      >
        <p className="task-description__empty-hint">
          Выберите задачу в списке по центру
        </p>
      </div>
    )
  }

  return (
    <TaskDescriptionEditorInner
      key={task.id}
      taskId={task.id}
      descriptionDoc={task.descriptionDoc}
      onChange={onChange}
    />
  )
}
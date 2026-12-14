import { useCallback, useEffect, useRef, useState } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import Table from '@tiptap/extension-table'
import TableRow from '@tiptap/extension-table-row'
import TableHeader from '@tiptap/extension-table-header'
import TableCell from '@tiptap/extension-table-cell'
import Image from '@tiptap/extension-image'
import Link from '@tiptap/extension-link'
import Mention from '@tiptap/extension-mention'
import { Extension } from '@tiptap/core'
import { ReactRenderer } from '@tiptap/react'
import Suggestion, { type SuggestionProps } from '@tiptap/suggestion'
import tippy, { type Instance as TippyInstance } from 'tippy.js'
import {
  Bold,
  Italic,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Code,
  Link as LinkIcon,
  Table as TableIcon,
} from 'lucide-react'

// ---------------------------------------------------------------------------
// Slash-command menu
// ---------------------------------------------------------------------------

interface SlashCommandItem {
  title: string
  command: (props: SuggestionProps) => void
}

function SlashCommandList({
  items,
  command,
}: {
  items: SlashCommandItem[]
  command: (item: SlashCommandItem) => void
}) {
  const [selected, setSelected] = useState(0)

  useEffect(() => {
    setSelected(0)
  }, [items])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        setSelected((s) => (s + 1) % items.length)
        e.preventDefault()
      } else if (e.key === 'ArrowUp') {
        setSelected((s) => (s - 1 + items.length) % items.length)
        e.preventDefault()
      } else if (e.key === 'Enter') {
        command(items[selected])
        e.preventDefault()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [items, selected, command])

  if (!items.length) return null

  return (
    <div className="z-50 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg">
      {items.map((item, i) => (
        <button
          key={item.title}
          onClick={() => command(item)}
          className={`flex w-full items-center px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 ${
            i === selected ? 'bg-slate-100' : ''
          }`}
        >
          {item.title}
        </button>
      ))}
    </div>
  )
}

function buildSlashCommands(): SlashCommandItem[] {
  return [
    {
      title: 'Heading 1',
      command: ({ editor, range }) => {
        editor.chain().focus().deleteRange(range).setHeading({ level: 1 }).run()
      },
    },
    {
      title: 'Heading 2',
      command: ({ editor, range }) => {
        editor.chain().focus().deleteRange(range).setHeading({ level: 2 }).run()
      },
    },
    {
      title: 'Heading 3',
      command: ({ editor, range }) => {
        editor.chain().focus().deleteRange(range).setHeading({ level: 3 }).run()
      },
    },
    {
      title: 'Bullet list',
      command: ({ editor, range }) => {
        editor.chain().focus().deleteRange(range).toggleBulletList().run()
      },
    },
    {
      title: 'Ordered list',
      command: ({ editor, range }) => {
        editor.chain().focus().deleteRange(range).toggleOrderedList().run()
      },
    },
    {
      title: 'Code block',
      command: ({ editor, range }) => {
        editor.chain().focus().deleteRange(range).toggleCodeBlock().run()
      },
    },
    {
      title: 'Table',
      command: ({ editor, range }) => {
        editor
          .chain()
          .focus()
          .deleteRange(range)
          .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
          .run()
      },
    },
  ]
}

const SlashCommand = Extension.create({
  name: 'slashCommand',
  addOptions() {
    return {
      suggestion: {
        char: '/',
        command: ({
          editor,
          range,
          props,
        }: {
          editor: ReturnType<typeof useEditor>
          range: { from: number; to: number }
          props: SlashCommandItem
        }) => {
          props.command({ editor, range } as SuggestionProps)
        },
        items: ({ query }: { query: string }) => {
          const q = query.toLowerCase()
          return buildSlashCommands().filter((item) =>
            item.title.toLowerCase().includes(q),
          )
        },
        render: () => {
          let component: ReactRenderer<
            { updateProps: (p: unknown) => void },
            { items: SlashCommandItem[]; command: (item: SlashCommandItem) => void }
          >
          let popup: TippyInstance[]

          return {
            onStart: (props: SuggestionProps) => {
              component = new ReactRenderer(SlashCommandList, {
                props: {
                  items: props.items as SlashCommandItem[],
                  command: (item: SlashCommandItem) => item.command(props),
                },
                editor: props.editor,
              })

              popup = tippy('body', {
                getReferenceClientRect: props.clientRect as () => DOMRect,
                appendTo: () => document.body,
                content: component.element,
                showOnCreate: true,
                interactive: true,
                trigger: 'manual',
                placement: 'bottom-start',
              })
            },
            onUpdate: (props: SuggestionProps) => {
              component.updateProps({
                items: props.items as SlashCommandItem[],
                command: (item: SlashCommandItem) => item.command(props),
              })
              popup[0].setProps({
                getReferenceClientRect: props.clientRect as () => DOMRect,
              })
            },
            onKeyDown: (props: { event: KeyboardEvent }) => {
              if (props.event.key === 'Escape') {
                popup[0].hide()
                return true
              }
              return false
            },
            onExit: () => {
              popup[0].destroy()
              component.destroy()
            },
          }
        },
      },
    }
  },
  addProseMirrorPlugins() {
    return [
      Suggestion({
        editor: this.editor,
        ...this.options.suggestion,
      }),
    ]
  },
})

// ---------------------------------------------------------------------------
// Toolbar
// ---------------------------------------------------------------------------

function ToolbarButton({
  active,
  onClick,
  title,
  children,
}: {
  active?: boolean
  onClick: () => void
  title: string
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onMouseDown={(e) => {
        e.preventDefault()
        onClick()
      }}
      title={title}
      className={`rounded p-1.5 text-slate-600 hover:bg-slate-100 ${
        active ? 'bg-slate-200 text-slate-900' : ''
      }`}
    >
      {children}
    </button>
  )
}

function Toolbar({ editor }: { editor: ReturnType<typeof useEditor> }) {
  if (!editor) return null

  const setLink = () => {
    const url = window.prompt('Enter URL')
    if (!url) return
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
  }

  return (
    <div className="flex flex-wrap items-center gap-0.5 border-b border-slate-200 px-2 py-1.5">
      <ToolbarButton
        active={editor.isActive('bold')}
        onClick={() => editor.chain().focus().toggleBold().run()}
        title="Bold"
      >
        <Bold className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        active={editor.isActive('italic')}
        onClick={() => editor.chain().focus().toggleItalic().run()}
        title="Italic"
      >
        <Italic className="h-4 w-4" />
      </ToolbarButton>
      <div className="mx-1 h-4 w-px bg-slate-200" />
      <ToolbarButton
        active={editor.isActive('heading', { level: 1 })}
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        title="Heading 1"
      >
        <Heading1 className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        active={editor.isActive('heading', { level: 2 })}
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        title="Heading 2"
      >
        <Heading2 className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        active={editor.isActive('heading', { level: 3 })}
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        title="Heading 3"
      >
        <Heading3 className="h-4 w-4" />
      </ToolbarButton>
      <div className="mx-1 h-4 w-px bg-slate-200" />
      <ToolbarButton
        active={editor.isActive('bulletList')}
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        title="Bullet list"
      >
        <List className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        active={editor.isActive('orderedList')}
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        title="Ordered list"
      >
        <ListOrdered className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        active={editor.isActive('codeBlock')}
        onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        title="Code block"
      >
        <Code className="h-4 w-4" />
      </ToolbarButton>
      <div className="mx-1 h-4 w-px bg-slate-200" />
      <ToolbarButton
        active={editor.isActive('link')}
        onClick={setLink}
        title="Link"
      >
        <LinkIcon className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        active={false}
        onClick={() =>
          editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
        }
        title="Insert table"
      >
        <TableIcon className="h-4 w-4" />
      </ToolbarButton>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

interface TiptapEditorProps {
  content: string
  onChange?: (html: string) => void
  editable?: boolean
  placeholder?: string
}

export default function TiptapEditor({
  content,
  onChange,
  editable = true,
  placeholder = 'Write something, or type / for commands…',
}: TiptapEditorProps) {
  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder }),
      Table.configure({ resizable: false }),
      TableRow,
      TableHeader,
      TableCell,
      Image,
      Link.configure({ openOnClick: false }),
      Mention.configure({
        suggestion: {
          items: ({ query }: { query: string }) =>
            ['Alice', 'Bob', 'Charlie', 'Dana'].filter((n) =>
              n.toLowerCase().startsWith(query.toLowerCase()),
            ),
          render: () => {
            let component: ReactRenderer<
              { updateProps: (p: unknown) => void },
              { items: string[]; command: (item: { id: string }) => void }
            >
            let popup: TippyInstance[]

            const MentionList = ({
              items,
              command,
            }: {
              items: string[]
              command: (item: { id: string }) => void
            }) => (
              <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg">
                {items.map((item) => (
                  <button
                    key={item}
                    onClick={() => command({ id: item })}
                    className="flex w-full px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                  >
                    @{item}
                  </button>
                ))}
              </div>
            )

            return {
              onStart: (props: SuggestionProps) => {
                component = new ReactRenderer(MentionList, {
                  props: {
                    items: props.items as string[],
                    command: props.command,
                  },
                  editor: props.editor,
                })
                popup = tippy('body', {
                  getReferenceClientRect: props.clientRect as () => DOMRect,
                  appendTo: () => document.body,
                  content: component.element,
                  showOnCreate: true,
                  interactive: true,
                  trigger: 'manual',
                  placement: 'bottom-start',
                })
              },
              onUpdate: (props: SuggestionProps) => {
                component.updateProps({
                  items: props.items as string[],
                  command: props.command,
                })
                popup[0].setProps({
                  getReferenceClientRect: props.clientRect as () => DOMRect,
                })
              },
              onKeyDown: (props: { event: KeyboardEvent }) => {
                if (props.event.key === 'Escape') {
                  popup[0].hide()
                  return true
                }
                return false
              },
              onExit: () => {
                popup[0].destroy()
                component.destroy()
              },
            }
          },
        },
      }),
      SlashCommand,
    ],
    content,
    editable,
    onUpdate: ({ editor: e }) => {
      onChangeRef.current?.(e.getHTML())
    },
  })

  const syncContent = useCallback(() => {
    if (!editor) return
    if (editor.getHTML() !== content) {
      editor.commands.setContent(content, false)
    }
  }, [editor, content])

  useEffect(() => {
    syncContent()
  }, [syncContent])

  useEffect(() => {
    editor?.setEditable(editable)
  }, [editor, editable])

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {editable && <Toolbar editor={editor} />}
      <EditorContent
        editor={editor}
        className="prose prose-slate max-w-none flex-1 overflow-y-auto px-6 py-4 focus-within:outline-none [&_.ProseMirror]:min-h-[200px] [&_.ProseMirror]:outline-none [&_.ProseMirror_p.is-editor-empty:first-child::before]:pointer-events-none [&_.ProseMirror_p.is-editor-empty:first-child::before]:float-left [&_.ProseMirror_p.is-editor-empty:first-child::before]:h-0 [&_.ProseMirror_p.is-editor-empty:first-child::before]:text-slate-400 [&_.ProseMirror_p.is-editor-empty:first-child::before]:content-[attr(data-placeholder)]"
      />
    </div>
  )
}

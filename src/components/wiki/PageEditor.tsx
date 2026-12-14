import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { useCreatePage, useUpdatePage } from '@/hooks/usePages'
import TiptapEditor from '@/components/wiki/editor/TiptapEditor'
import type { Page } from '@/types/wiki'

interface PageEditorProps {
  folderId: string
  page?: Page
  onClose: (savedPageId?: string) => void
}

export default function PageEditor({ folderId, page, onClose }: PageEditorProps) {
  const isEdit = Boolean(page)
  const [title, setTitle] = useState(page?.title ?? '')
  const [content, setContent] = useState(page?.content ?? '')

  const createMutation = useCreatePage()
  const updateMutation = useUpdatePage()
  const isPending = createMutation.isPending || updateMutation.isPending
  const error = createMutation.error ?? updateMutation.error

  async function handleSave() {
    if (!title.trim()) return
    if (isEdit && page) {
      const saved = await updateMutation.mutateAsync({
        pageId: page.id,
        folderId,
        title: title.trim(),
        content,
      })
      onClose(saved.id)
    } else {
      const saved = await createMutation.mutateAsync({
        folderId,
        title: title.trim(),
        content,
      })
      onClose(saved.id)
    }
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-6 py-3">
        <h2 className="text-sm font-semibold text-slate-700">
          {isEdit ? 'Edit page' : 'New page'}
        </h2>
        <div className="flex items-center gap-2">
          {error && (
            <span className="text-xs text-red-600">{error.message}</span>
          )}
          <button
            type="button"
            onClick={() => onClose()}
            disabled={isPending}
            className="rounded-md px-3 py-1.5 text-sm text-slate-500 hover:bg-slate-100 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => void handleSave()}
            disabled={isPending || !title.trim()}
            className="flex items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Save draft
          </button>
        </div>
      </div>

      {/* Title */}
      <div className="shrink-0 border-b border-slate-100 px-6 py-3">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Page title"
          className="w-full text-xl font-bold text-slate-900 placeholder:text-slate-300 focus:outline-none"
        />
      </div>

      {/* Editor */}
      <div className="flex min-h-0 flex-1 flex-col">
        <TiptapEditor content={content} onChange={setContent} editable />
      </div>
    </div>
  )
}

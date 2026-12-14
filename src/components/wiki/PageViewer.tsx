import { useState } from 'react'
import { Edit2, Trash2, Loader2, User, Clock, Tag } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { useDeletePage } from '@/hooks/usePages'
import TiptapEditor from '@/components/wiki/editor/TiptapEditor'
import AttachmentPanel from '@/components/wiki/AttachmentPanel'
import type { Page } from '@/types/wiki'

function statusBadgeClass(status: Page['status']): string {
  switch (status) {
    case 'PUBLISHED':
      return 'bg-green-100 text-green-700'
    case 'REVIEW':
      return 'bg-yellow-100 text-yellow-700'
    default:
      return 'bg-slate-100 text-slate-500'
  }
}

interface PageViewerProps {
  page: Page
  folderId: string
  onEdit: () => void
  onDeleted: () => void
}

export default function PageViewer({ page, folderId, onEdit, onDeleted }: PageViewerProps) {
  const { user } = useAuth()
  const canEdit = user?.role === 'ADMIN' || user?.role === 'EDITOR'
  const [confirmDelete, setConfirmDelete] = useState(false)
  const deleteMutation = useDeletePage()

  async function handleDelete() {
    await deleteMutation.mutateAsync({ pageId: page.id, folderId })
    onDeleted()
  }

  const displayContent = page.publishedContent ?? page.content

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="shrink-0 border-b border-slate-100 px-6 py-4">
        <div className="flex items-start justify-between gap-4">
          <h1 className="text-xl font-bold text-slate-900">{page.title}</h1>
          {canEdit && (
            <div className="flex shrink-0 items-center gap-2">
              <button
                onClick={onEdit}
                className="flex items-center gap-1.5 rounded-md border border-slate-200 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50"
              >
                <Edit2 className="h-3.5 w-3.5" />
                Edit
              </button>
              {confirmDelete ? (
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-slate-500">Delete this page?</span>
                  <button
                    onClick={() => void handleDelete()}
                    disabled={deleteMutation.isPending}
                    className="flex items-center gap-1 rounded-md bg-red-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50"
                  >
                    {deleteMutation.isPending ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : null}
                    Yes, delete
                  </button>
                  <button
                    onClick={() => setConfirmDelete(false)}
                    className="rounded-md px-2.5 py-1.5 text-xs text-slate-500 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmDelete(true)}
                  className="flex items-center gap-1.5 rounded-md border border-red-200 px-3 py-1.5 text-sm text-red-500 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              )}
            </div>
          )}
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-400">
          <span className="flex items-center gap-1">
            <User className="h-3.5 w-3.5" />
            {page.createdAt ? new Date(page.createdAt).toLocaleDateString() : '—'}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            Updated {page.updatedAt ? new Date(page.updatedAt).toLocaleDateString() : '—'}
          </span>
          {page.tags.length > 0 && (
            <span className="flex items-center gap-1">
              <Tag className="h-3.5 w-3.5" />
              {page.tags.map((t) => (
                <span
                  key={t}
                  className="rounded-full border border-slate-200 px-1.5 py-0.5"
                >
                  {t}
                </span>
              ))}
            </span>
          )}
          <span
            className={`rounded px-1.5 py-0.5 font-medium ${statusBadgeClass(page.status)}`}
          >
            {page.status.charAt(0) + page.status.slice(1).toLowerCase()}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        <TiptapEditor content={displayContent} editable={false} />
        <AttachmentPanel pageId={page.id} />
      </div>
    </div>
  )
}

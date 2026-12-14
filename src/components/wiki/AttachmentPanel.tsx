import { useRef, useState } from 'react'
import {
  Paperclip,
  Download,
  Trash2,
  FileText,
  FileImage,
  FileSpreadsheet,
  Upload,
  Loader2,
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import {
  useAttachments,
  useUploadAttachment,
  useDeleteAttachment,
  downloadAttachment,
  validateAttachmentFile,
  ALLOWED_MIME_TYPES,
} from '@/hooks/useAttachments'
import type { Attachment } from '@/types/wiki'

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

function fileIcon(mimeType: string) {
  if (mimeType.startsWith('image/')) return <FileImage className="h-4 w-4 shrink-0 text-blue-500" />
  if (mimeType.includes('spreadsheet') || mimeType.includes('excel'))
    return <FileSpreadsheet className="h-4 w-4 shrink-0 text-green-600" />
  return <FileText className="h-4 w-4 shrink-0 text-slate-400" />
}

const ACCEPT = Array.from(ALLOWED_MIME_TYPES).join(',')

interface AttachmentRowProps {
  attachment: Attachment
  pageId: string
  canDelete: boolean
}

function AttachmentRow({ attachment, pageId, canDelete }: AttachmentRowProps) {
  const [downloading, setDownloading] = useState(false)
  const deleteMutation = useDeleteAttachment(pageId)

  async function handleDownload() {
    setDownloading(true)
    try {
      await downloadAttachment(pageId, attachment.id, attachment.fileName)
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm">
      {fileIcon(attachment.mimeType)}
      <span className="min-w-0 flex-1 truncate font-medium text-slate-800">{attachment.fileName}</span>
      <span className="shrink-0 text-xs text-slate-400">{formatBytes(attachment.sizeBytes)}</span>
      <button
        onClick={handleDownload}
        disabled={downloading}
        className="flex shrink-0 items-center gap-1 rounded px-2 py-1 text-xs text-slate-500 hover:bg-slate-100 hover:text-slate-800 disabled:opacity-50"
        title="Download"
      >
        {downloading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Download className="h-3.5 w-3.5" />
        )}
        Download
      </button>
      {canDelete && (
        <button
          onClick={() => deleteMutation.mutate(attachment.id)}
          disabled={deleteMutation.isPending}
          className="flex shrink-0 items-center gap-1 rounded px-2 py-1 text-xs text-red-500 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
          title="Delete"
        >
          {deleteMutation.isPending ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Trash2 className="h-3.5 w-3.5" />
          )}
        </button>
      )}
    </div>
  )
}

interface AttachmentPanelProps {
  pageId: string
}

export default function AttachmentPanel({ pageId }: AttachmentPanelProps) {
  const { user } = useAuth()
  const canUpload = user?.role === 'ADMIN' || user?.role === 'EDITOR'
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [validationError, setValidationError] = useState<string | null>(null)

  const { data: attachments, isLoading } = useAttachments(pageId)
  const uploadMutation = useUploadAttachment(pageId)

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    e.target.value = ''

    const error = validateAttachmentFile(file)
    if (error) {
      setValidationError(error)
      return
    }
    setValidationError(null)
    uploadMutation.mutate(file)
  }

  return (
    <div className="border-t border-slate-100 px-6 py-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <Paperclip className="h-4 w-4" />
          Attachments
          {attachments && attachments.length > 0 && (
            <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-xs text-slate-500">
              {attachments.length}
            </span>
          )}
        </h2>
        {canUpload && (
          <>
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadMutation.isPending}
              className="flex items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {uploadMutation.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              {uploadMutation.isPending ? 'Uploading…' : 'Upload file'}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept={ACCEPT}
              className="hidden"
              onChange={handleFileChange}
            />
          </>
        )}
      </div>

      {validationError && (
        <p className="mb-3 rounded-md bg-red-50 px-3 py-2 text-xs text-red-700">{validationError}</p>
      )}

      {uploadMutation.isError && (
        <p className="mb-3 rounded-md bg-red-50 px-3 py-2 text-xs text-red-700">
          Upload failed: {uploadMutation.error.message}
        </p>
      )}

      {isLoading ? (
        <div className="space-y-2">
          {[1, 2].map((i) => (
            <div key={i} className="h-10 animate-pulse rounded-lg bg-slate-100" />
          ))}
        </div>
      ) : attachments && attachments.length > 0 ? (
        <div className="space-y-2">
          {attachments.map((attachment) => (
            <AttachmentRow
              key={attachment.id}
              attachment={attachment}
              pageId={pageId}
              canDelete={canUpload}
            />
          ))}
        </div>
      ) : (
        <p className="text-xs text-slate-400">No attachments yet.</p>
      )}
    </div>
  )
}

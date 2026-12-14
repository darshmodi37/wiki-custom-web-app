import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/lib/apiClient'
import type { Attachment } from '@/types/wiki'

const MAX_SIZE_BYTES = 50 * 1024 * 1024 // 50 MB

export const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'image/svg+xml',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain',
  'text/csv',
  'application/zip',
])

export function validateAttachmentFile(file: File): string | null {
  if (file.size > MAX_SIZE_BYTES) {
    return `File exceeds the 50 MB size limit (${(file.size / 1024 / 1024).toFixed(1)} MB).`
  }
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return `File type "${file.type || 'unknown'}" is not allowed. Accepted types: images, PDF, Word, Excel, plain text, CSV, ZIP.`
  }
  return null
}

export function useAttachments(pageId: string) {
  return useQuery<Attachment[]>({
    queryKey: ['attachments', pageId],
    queryFn: () => apiClient.get<Attachment[]>(`/pages/${pageId}/attachments`),
    enabled: Boolean(pageId),
  })
}

export function useUploadAttachment(pageId: string) {
  const queryClient = useQueryClient()
  return useMutation<Attachment, Error, File>({
    mutationFn: (file: File) => {
      const error = validateAttachmentFile(file)
      if (error) throw new Error(error)
      const form = new FormData()
      form.append('file', file)
      return apiClient.uploadFile<Attachment>(`/pages/${pageId}/attachments`, form)
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['attachments', pageId] })
    },
  })
}

export function useDeleteAttachment(pageId: string) {
  const queryClient = useQueryClient()
  return useMutation<void, Error, string>({
    mutationFn: (attachmentId: string) =>
      apiClient.delete<void>(`/pages/${pageId}/attachments/${attachmentId}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['attachments', pageId] })
    },
  })
}

export async function downloadAttachment(
  pageId: string,
  attachmentId: string,
  fileName: string,
): Promise<void> {
  const blob = await apiClient.downloadFile(`/pages/${pageId}/attachments/${attachmentId}/download`)
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = fileName
  document.body.appendChild(anchor)
  anchor.click()
  document.body.removeChild(anchor)
  URL.revokeObjectURL(url)
}

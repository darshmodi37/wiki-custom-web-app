import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/lib/apiClient'
import type { Page, Visibility } from '@/types/wiki'

export function usePagesByFolder(folderId: string) {
  return useQuery<Page[]>({
    queryKey: ['pages', folderId],
    queryFn: () => apiClient.get<Page[]>(`/folders/${folderId}/pages`),
    enabled: Boolean(folderId),
  })
}

export function usePage(pageId: string) {
  return useQuery<Page>({
    queryKey: ['page', pageId],
    queryFn: () => apiClient.get<Page>(`/pages/${pageId}`),
    enabled: Boolean(pageId),
  })
}

interface CreatePageDto {
  folderId: string
  title: string
  content: string
  visibility?: Visibility
}

export function useCreatePage() {
  const queryClient = useQueryClient()
  return useMutation<Page, Error, CreatePageDto>({
    mutationFn: ({ folderId, title, content, visibility = 'INTERNAL' }) =>
      apiClient.post<Page>(`/folders/${folderId}/pages`, { title, content, visibility }),
    onSuccess: (_, { folderId }) => {
      void queryClient.invalidateQueries({ queryKey: ['pages', folderId] })
    },
  })
}

interface UpdatePageDto {
  pageId: string
  folderId: string
  title: string
  content: string
}

export function useUpdatePage() {
  const queryClient = useQueryClient()
  return useMutation<Page, Error, UpdatePageDto>({
    mutationFn: ({ pageId, title, content }) =>
      apiClient.put<Page>(`/pages/${pageId}`, { title, content }),
    onSuccess: (_, { pageId, folderId }) => {
      void queryClient.invalidateQueries({ queryKey: ['page', pageId] })
      void queryClient.invalidateQueries({ queryKey: ['pages', folderId] })
    },
  })
}

interface DeletePageDto {
  pageId: string
  folderId: string
}

export function useDeletePage() {
  const queryClient = useQueryClient()
  return useMutation<void, Error, DeletePageDto>({
    mutationFn: ({ pageId }) => apiClient.delete<void>(`/pages/${pageId}`),
    onSuccess: (_, { folderId }) => {
      void queryClient.invalidateQueries({ queryKey: ['pages', folderId] })
    },
  })
}

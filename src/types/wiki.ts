export type Role = 'ADMIN' | 'EDITOR' | 'GROUP_ADMIN' | 'READER'

export type Visibility = 'PRIVATE' | 'INTERNAL' | 'USER_GROUP' | 'PUBLIC'

export type PageStatus = 'DRAFT' | 'REVIEW' | 'PUBLISHED'

export type ShareAccessLevel = 'VIEW' | 'EDIT'

export interface User {
  id: string
  email: string
  name: string
  role: Role
  authProvider: 'keycloak' | 'local'
}

export interface Folder {
  id: string
  name: string
  parentId: string | null
  visibility: Visibility
  displayOrder: number
  createdAt: string
  updatedAt: string
}

export interface Page {
  id: string
  slug: string
  title: string
  content: string
  publishedContent: string | null
  status: PageStatus
  folderId: string
  visibility: Visibility
  tags: string[]
  isPublicShare: boolean
  publicShareToken: string | null
  version: number
  createdAt: string
  updatedAt: string
  publishedAt: string | null
}

export interface WikiEntry {
  id: string
  slug: string
  title: string
  content: string
  createdAt: string
  updatedAt: string
}

export interface PagedResult<T> {
  items: T[]
  totalCount: number
  page: number
  pageSize: number
}

export interface Attachment {
  id: string
  pageId: string
  fileName: string
  mimeType: string
  sizeBytes: number
  createdAt: string
  createdBy: string
}

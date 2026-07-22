export type FileType = 'image' | 'document' | 'other'

export interface FileItem {
  id: string
  name: string
  size: number
  type: FileType
  createTime: string
}

export interface FileQuery {
  page: number
  pageSize: number
  type?: FileType
}

export interface FileTypeCount {
  image: number
  document: number
  other: number
}

export interface UploadResponse {
  id: string
  name: string
  url: string
  size: number
  type: FileType
}
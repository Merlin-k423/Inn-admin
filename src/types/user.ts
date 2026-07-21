export interface User {
  id: string
  username: string
  nickname: string
  email: string
  phone: string
  role: 'admin' | 'editor' | 'user'
  status: 0 | 1 // 0=disabled, 1=active
  avatar: string
  createTime: string
}

export interface UserQuery {
  page: number
  pageSize: number
  keyword?: string
  status?: number
}

export interface UserForm {
  username: string
  nickname: string
  email: string
  phone: string
  role: string
  password?: string
}

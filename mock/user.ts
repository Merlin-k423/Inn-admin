import type { MockMethod } from 'vite-plugin-mock'
import { success, successPage, fail, delay, mockList, Mock } from './utils'

// In-memory user DB
let userDb = mockList(() => ({
  id: Mock.mock('@id'),
  username: Mock.mock('@word(5, 10)'),
  nickname: Mock.mock('@cname'),
  email: Mock.mock('@email'),
  phone: Mock.mock('@phone'),
  role: Mock.mock('@pick(["admin", "editor", "user"])'),
  status: Mock.mock('@pick([1, 1, 1, 0])'), // 1=active, 0=disabled
  avatar: '',
  createTime: Mock.mock('@datetime("yyyy-MM-dd HH:mm:ss")'),
}), 36)

export default [
  {
    url: '/api/user/login',
    method: 'post',
    response: async () => {
      await delay()
      return success({
        token: 'mock-token-' + Date.now(),
        username: 'admin',
        avatar: '',
      }, '登录成功')
    },
  },
  {
    url: '/api/user/info',
    method: 'get',
    response: async () => {
      await delay()
      return success({
        username: 'admin',
        nickname: '管理员',
        roles: ['admin'],
        avatar: '',
        permissions: ['dashboard', 'user', 'order', 'file', 'settings'],
      })
    },
  },
  {
    url: '/api/user/list',
    method: 'get',
    response: async ({ query }) => {
      await delay()
      const page = Number(query.page) || 1
      const pageSize = Number(query.pageSize) || 10
      const keyword = (query.keyword || '').toString().toLowerCase()
      const status = Number(query.status) || undefined

      let filtered = [...userDb]
      if (keyword) {
        filtered = filtered.filter(
          (u) =>
            u.username.toLowerCase().includes(keyword) ||
            u.nickname.includes(keyword) ||
            u.email.toLowerCase().includes(keyword),
        )
      }
      if (status !== undefined) {
        filtered = filtered.filter((u) => u.status === status)
      }

      const total = filtered.length
      const list = filtered.slice((page - 1) * pageSize, page * pageSize)
      return successPage(list, total, page, pageSize)
    },
  },
  {
    url: '/api/user/create',
    method: 'post',
    response: async ({ body }) => {
      await delay()
      const newUser = {
        id: Mock.mock('@id'),
        ...body,
        status: 1,
        createTime: Mock.mock('@datetime("yyyy-MM-dd HH:mm:ss")'),
      }
      userDb.unshift(newUser)
      return success(null, '创建成功')
    },
  },
  {
    url: '/api/user/update',
    method: 'put',
    response: async ({ body }) => {
      await delay()
      const idx = userDb.findIndex((u) => u.id === body.id)
      if (idx === -1) return fail('用户不存在')
      userDb[idx] = { ...userDb[idx], ...body }
      return success(null, '更新成功')
    },
  },
  {
    url: '/api/user/delete',
    method: 'delete',
    response: async ({ body }) => {
      await delay()
      const idx = userDb.findIndex((u) => u.id === body.id)
      if (idx === -1) return fail('用户不存在')
      userDb.splice(idx, 1)
      return success(null, '删除成功')
    },
  },
  {
    url: '/api/user/batch-delete',
    method: 'post',
    response: async ({ body }) => {
      await delay()
      const ids: string[] = body.ids || []
      userDb = userDb.filter((u) => !ids.includes(u.id))
      return success(null, `成功删除 ${ids.length} 条记录`)
    },
  },
] as MockMethod[]

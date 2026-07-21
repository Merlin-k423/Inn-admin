import type { MockMethod } from 'vite-plugin-mock'
import { success, delay, Mock, fail } from './utils'

let settings = {
  siteName: 'Inn Admin',
  logo: '',
  footerText: 'Inn Admin © 2026 All Rights Reserved',
  primaryColor: '#409eff',
  sidebarTheme: 'dark',
  enableRegister: false,
  enableCaptcha: true,
  recordPerPage: 10,
  sessionTimeout: 30,
}

// Current user profile
let profile = {
  nickname: '管理员',
  email: 'admin@example.com',
  phone: '13800000000',
  avatar: '',
}

export default [
  {
    url: '/api/settings',
    method: 'get',
    response: async () => {
      await delay()
      return success(settings)
    },
  },
  {
    url: '/api/settings',
    method: 'put',
    response: async ({ body }) => {
      await delay()
      settings = { ...settings, ...body }
      return success(null, '保存成功')
    },
  },
  {
    url: '/api/profile',
    method: 'get',
    response: async () => {
      await delay()
      return success(profile)
    },
  },
  {
    url: '/api/profile',
    method: 'put',
    response: async ({ body }) => {
      await delay()
      profile = { ...profile, ...body }
      return success(null, '更新成功')
    },
  },
  {
    url: '/api/profile/password',
    method: 'put',
    response: async () => {
      await delay()
      return success(null, '密码修改成功')
    },
  },
] as MockMethod[]

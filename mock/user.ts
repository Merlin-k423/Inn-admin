import type { MockMethod } from 'vite-plugin-mock'

export default [
  {
    url: '/api/user/login',
    method: 'post',
    response: () => {
      return {
        code: 200,
        message: '登录成功',
        data: {
          token: 'mock-token-' + Date.now(),
          username: 'admin',
          avatar: '',
        },
      }
    },
  },
  {
    url: '/api/user/info',
    method: 'get',
    response: () => {
      return {
        code: 200,
        message: '获取成功',
        data: {
          username: 'admin',
          roles: ['admin'],
          avatar: '',
        },
      }
    },
  },
] as MockMethod[]

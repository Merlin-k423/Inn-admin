import Mock from 'mockjs'

let userDb: any[] = Array.from({ length: 36 }, () => ({
  id: Mock.mock('@id'),
  username: Mock.mock('@word(5, 10)'),
  nickname: Mock.mock('@cname'),
  email: Mock.mock('@email'),
  phone: Mock.mock('@phone'),
  role: Mock.mock('@pick(["admin", "editor", "user"])'),
  status: Mock.mock('@pick([1, 1, 1, 0])'),
  avatar: '',
  createTime: Mock.mock('@datetime("yyyy-MM-dd HH:mm:ss")'),
}))

let orderDb: any[] = Array.from({ length: 50 }, () => ({
  id: Mock.mock('@id'),
  orderNo: Mock.mock('@string("upper", 10)') + Date.now().toString().slice(-6),
  customerName: Mock.mock('@cname'),
  amount: Mock.mock('@float(100, 5000, 2, 2)'),
  status: Mock.mock('@pick([0, 1, 2, 3])'),
  createTime: Mock.mock('@datetime("yyyy-MM-dd HH:mm:ss")'),
}))

let fileDb: any[] = Array.from({ length: 20 }, () => ({
  id: Mock.mock('@id'),
  name: Mock.mock('@word(3, 8)') + '.' + Mock.mock('@pick(["jpg", "png", "pdf", "docx", "xlsx"])'),
  size: Mock.mock('@float(10, 5000, 0, 2)'),
  type: Mock.mock('@pick(["image", "document", "other"])'),
  createTime: Mock.mock('@datetime("yyyy-MM-dd HH:mm:ss")'),
}))

export default [
  {
    url: '/api/user/login',
    method: 'post',
    response: () => ({ code: 200, message: '登录成功', data: { token: 'mock-token-' + Date.now(), username: 'admin', avatar: '' } }),
  },
  {
    url: '/api/user/info',
    method: 'get',
    response: () => ({ code: 200, message: '获取成功', data: { username: 'admin', nickname: '管理员', roles: ['admin'], avatar: '', permissions: ['dashboard', 'user', 'order', 'file', 'settings'] } }),
  },
  {
    url: '/api/user/list',
    method: 'get',
    response: ({ query }) => {
      const page = Number(query?.page) || 1
      const pageSize = Number(query?.pageSize) || 10
      const keyword = (query?.keyword || '').toString().toLowerCase()
      const status = query?.status !== undefined ? Number(query.status) : undefined
      let filtered = [...userDb]
      if (keyword) {
        filtered = filtered.filter((u) => u.username.toLowerCase().includes(keyword) || u.nickname.includes(keyword) || u.email.toLowerCase().includes(keyword))
      }
      if (status !== undefined) {
        filtered = filtered.filter((u) => u.status === status)
      }
      const total = filtered.length
      const list = filtered.slice((page - 1) * pageSize, page * pageSize)
      return { code: 200, message: '获取成功', data: { list, total, page, pageSize } }
    },
  },
  {
    url: '/api/user/create',
    method: 'post',
    response: ({ body }) => {
      const newUser = { id: Mock.mock('@id'), ...body, status: 1, createTime: Mock.mock('@datetime("yyyy-MM-dd HH:mm:ss")') }
      userDb.unshift(newUser)
      return { code: 200, message: '创建成功', data: null }
    },
  },
  {
    url: '/api/user/update',
    method: 'put',
    response: ({ body }) => {
      const idx = userDb.findIndex((u) => u.id === body.id)
      if (idx === -1) return { code: 500, message: '用户不存在', data: null }
      userDb[idx] = { ...userDb[idx], ...body }
      return { code: 200, message: '更新成功', data: null }
    },
  },
  {
    url: '/api/user/delete',
    method: 'delete',
    response: ({ body }) => {
      const idx = userDb.findIndex((u) => u.id === body.id)
      if (idx === -1) return { code: 500, message: '用户不存在', data: null }
      userDb.splice(idx, 1)
      return { code: 200, message: '删除成功', data: null }
    },
  },
  {
    url: '/api/user/batch-delete',
    method: 'post',
    response: ({ body }) => {
      const ids: string[] = body.ids || []
      userDb = userDb.filter((u) => !ids.includes(u.id))
      return { code: 200, message: `成功删除 ${ids.length} 条记录`, data: null }
    },
  },
  { url: '/api/dashboard/kpi', method: 'get', response: () => ({ code: 200, message: '获取成功', data: { totalUsers: Mock.mock('@integer(1000, 5000)'), totalOrders: Mock.mock('@integer(500, 2000)'), totalRevenue: Mock.mock('@float(50000, 200000, 2, 2)'), totalFiles: Mock.mock('@integer(100, 500)') } }) },
  {
    url: '/api/dashboard/weekly-trend',
    method: 'get',
    response: () => ({ code: 200, message: '获取成功', data: Array.from({ length: 7 }, (_, i) => ({ date: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'][i], users: Mock.mock('@integer(100, 300)'), orders: Mock.mock('@integer(50, 150)'), revenue: Mock.mock('@float(5000, 15000, 2, 2)') })) }),
  },
  { url: '/api/dashboard/category-distribution', method: 'get', response: () => ({ code: 200, message: '获取成功', data: [{ name: '电子产品', value: Mock.mock('@integer(100, 500)') }, { name: '服装配饰', value: Mock.mock('@integer(100, 500)') }, { name: '食品饮料', value: Mock.mock('@integer(100, 500)') }, { name: '家居用品', value: Mock.mock('@integer(100, 500)') }, { name: '其他', value: Mock.mock('@integer(50, 200)') }] }) },
  { url: '/api/dashboard/recent-orders', method: 'get', response: () => ({ code: 200, message: '获取成功', data: orderDb.slice(0, 5) }) },
  {
    url: '/api/order/list',
    method: 'get',
    response: ({ query }) => {
      const page = Number(query?.page) || 1
      const pageSize = Number(query?.pageSize) || 10
      const keyword = (query?.keyword || '').toString().toLowerCase()
      const status = query?.status !== undefined ? Number(query.status) : undefined
      let filtered = [...orderDb]
      if (keyword) {
        filtered = filtered.filter((o) => o.orderNo.toLowerCase().includes(keyword) || o.customerName.includes(keyword))
      }
      if (status !== undefined) {
        filtered = filtered.filter((o) => o.status === status)
      }
      const total = filtered.length
      const list = filtered.slice((page - 1) * pageSize, page * pageSize)
      return { code: 200, message: '获取成功', data: { list, total, page, pageSize } }
    },
  },
  { url: '/api/order/detail', method: 'get', response: ({ query }) => { const order = orderDb.find((o) => o.id === query?.id); return order ? { code: 200, message: '获取成功', data: order } : { code: 500, message: '订单不存在', data: null } } },
  { url: '/api/order/update-status', method: 'put', response: ({ body }) => { const idx = orderDb.findIndex((o) => o.id === body.id); if (idx === -1) return { code: 500, message: '订单不存在', data: null }; orderDb[idx].status = body.status; return { code: 200, message: '状态更新成功', data: null } } },
  { url: '/api/order/delete', method: 'delete', response: ({ body }) => { const idx = orderDb.findIndex((o) => o.id === body.id); if (idx === -1) return { code: 500, message: '订单不存在', data: null }; orderDb.splice(idx, 1); return { code: 200, message: '删除成功', data: null } } },
  {
    url: '/api/order/status-count',
    method: 'get',
    response: () => {
      const counts = { pending: 0, paid: 0, shipped: 0, completed: 0 }
      orderDb.forEach((o) => { const keys = ['pending', 'paid', 'shipped', 'completed'] as const; if (o.status >= 0 && o.status < keys.length) counts[keys[o.status]]++ })
      return { code: 200, message: '获取成功', data: counts }
    },
  },
  {
    url: '/api/file/list',
    method: 'get',
    response: ({ query }) => {
      const page = Number(query?.page) || 1
      const pageSize = Number(query?.pageSize) || 10
      const type = query?.type
      let filtered = [...fileDb]
      if (type) filtered = filtered.filter((f) => f.type === type)
      const total = filtered.length
      const list = filtered.slice((page - 1) * pageSize, page * pageSize)
      return { code: 200, message: '获取成功', data: { list, total, page, pageSize } }
    },
  },
  { url: '/api/file/type-count', method: 'get', response: () => { const counts: Record<string, number> = {}; fileDb.forEach((f) => { counts[f.type] = (counts[f.type] || 0) + 1 }); return { code: 200, message: '获取成功', data: counts } } },
  { url: '/api/file/upload', method: 'post', response: ({ body }) => { const newFile = { id: Mock.mock('@id'), ...body, createTime: Mock.mock('@datetime("yyyy-MM-dd HH:mm:ss")') }; fileDb.unshift(newFile); return { code: 200, message: '上传成功', data: null } } },
  { url: '/api/file/delete', method: 'delete', response: ({ body }) => { const idx = fileDb.findIndex((f) => f.id === body.id); if (idx === -1) return { code: 500, message: '文件不存在', data: null }; fileDb.splice(idx, 1); return { code: 200, message: '删除成功', data: null } } },
  { url: '/api/file/batch-delete', method: 'post', response: ({ body }) => { const ids: string[] = body.ids || []; fileDb = fileDb.filter((f) => !ids.includes(f.id)); return { code: 200, message: `成功删除 ${ids.length} 条记录`, data: null } } },
  { url: '/api/settings/system', method: 'get', response: () => ({ code: 200, message: '获取成功', data: { siteName: 'Inn Admin', siteTitle: '通用后台管理系统', logoUrl: '', faviconUrl: '', description: '基于 Vue3 + TypeScript + Element Plus 的后台管理系统' } }) },
  { url: '/api/settings/save', method: 'post', response: () => ({ code: 200, message: '保存成功', data: null }) },
  { url: '/api/settings/profile', method: 'get', response: () => ({ code: 200, message: '获取成功', data: { username: 'admin', nickname: '管理员', email: 'admin@example.com', phone: '13800138000', avatar: '' } }) },
  { url: '/api/settings/update-profile', method: 'post', response: () => ({ code: 200, message: '更新成功', data: null }) },
  { url: '/api/settings/change-password', method: 'post', response: () => ({ code: 200, message: '密码修改成功', data: null }) },
]

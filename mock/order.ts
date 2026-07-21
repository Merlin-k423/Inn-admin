import type { MockMethod } from 'vite-plugin-mock'
import { success, successPage, fail, delay, mockList, Mock } from './utils'

let orderDb = mockList(() => ({
  id: Mock.mock('@id'),
  orderNo: 'ORD-' + Mock.mock('@datetime("yyyyMMddHHmmss")'),
  customer: Mock.mock('@cname'),
  phone: Mock.mock('@phone'),
  amount: Mock.mock('@float(50, 9999, 2, 2)'),
  status: Mock.mock('@pick(["pending", "paid", "shipped", "completed", "cancelled"])'),
  paymentMethod: Mock.mock('@pick(["alipay", "wechat", "card"])'),
  address: Mock.mock('@county(true)') + Mock.mock('@string("lower", 5, 10)') + '号',
  remark: Mock.mock('@csentence(5, 15)'),
  createTime: Mock.mock('@datetime("yyyy-MM-dd HH:mm:ss")'),
  updateTime: Mock.mock('@datetime("yyyy-MM-dd HH:mm:ss")'),
}), 48)

const statusMap: Record<string, string> = {
  pending: '待付款',
  paid: '已付款',
  shipped: '已发货',
  completed: '已完成',
  cancelled: '已取消',
}

export default [
  {
    url: '/api/order/list',
    method: 'get',
    response: async ({ query }) => {
      await delay()
      const page = Number(query.page) || 1
      const pageSize = Number(query.pageSize) || 10
      const keyword = (query.keyword || '').toString()
      const status = (query.status || '').toString()

      let filtered = [...orderDb]
      if (keyword) {
        filtered = filtered.filter(
          (o) =>
            o.orderNo.includes(keyword) ||
            o.customer.includes(keyword) ||
            o.phone.includes(keyword),
        )
      }
      if (status) {
        filtered = filtered.filter((o) => o.status === status)
      }

      // Sort by createTime desc
      filtered.sort((a, b) => b.createTime.localeCompare(a.createTime))

      const total = filtered.length
      const list = filtered.slice((page - 1) * pageSize, page * pageSize).map((o) => ({
        ...o,
        statusLabel: statusMap[o.status] || o.status,
      }))
      return successPage(list, total, page, pageSize)
    },
  },
  {
    url: '/api/order/detail',
    method: 'get',
    response: async ({ query }) => {
      await delay()
      const order = orderDb.find((o) => o.id === query.id)
      if (!order) return fail('订单不存在')
      return success({
        ...order,
        statusLabel: statusMap[order.status] || order.status,
        items: mockList(
          () => ({
            name: Mock.mock('@ctitle(3, 8)'),
            price: Mock.mock('@float(10, 500, 2, 2)'),
            quantity: Mock.mock('@integer(1, 5)'),
          }),
          Mock.mock('@integer(1, 4)'),
        ),
      })
    },
  },
  {
    url: '/api/order/update-status',
    method: 'put',
    response: async ({ body }) => {
      await delay()
      const order = orderDb.find((o) => o.id === body.id)
      if (!order) return fail('订单不存在')
      order.status = body.status
      order.updateTime = Mock.mock('@datetime("yyyy-MM-dd HH:mm:ss")')
      return success(null, '状态更新成功')
    },
  },
  {
    url: '/api/order/delete',
    method: 'delete',
    response: async ({ body }) => {
      await delay()
      orderDb = orderDb.filter((o) => o.id !== body.id)
      return success(null, '删除成功')
    },
  },
  {
    url: '/api/order/status-stats',
    method: 'get',
    response: async () => {
      await delay()
      const stats = [
        { status: 'pending', label: '待付款', count: orderDb.filter((o) => o.status === 'pending').length },
        { status: 'paid', label: '已付款', count: orderDb.filter((o) => o.status === 'paid').length },
        { status: 'shipped', label: '已发货', count: orderDb.filter((o) => o.status === 'shipped').length },
        { status: 'completed', label: '已完成', count: orderDb.filter((o) => o.status === 'completed').length },
        { status: 'cancelled', label: '已取消', count: orderDb.filter((o) => o.status === 'cancelled').length },
      ]
      return success(stats)
    },
  },
] as MockMethod[]

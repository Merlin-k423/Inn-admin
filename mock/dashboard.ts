import type { MockMethod } from 'vite-plugin-mock'
import { success, delay, Mock } from './utils'

const dashboardData = {
  /** KPIs */
  kpi: {
    totalUsers: Mock.mock('@integer(1200, 5000)'),
    totalOrders: Mock.mock('@integer(800, 3000)'),
    totalRevenue: Mock.mock('@float(100000, 500000, 2, 2)'),
    totalFiles: Mock.mock('@integer(200, 1000)'),
  },

  /** Weekly trends (last 7 days) */
  weeklyTrend: Array.from({ length: 7 }, (_, i) => ({
    date: Mock.mock(`@date('MM-dd')`),
    users: Mock.mock('@integer(10, 100)'),
    orders: Mock.mock('@integer(5, 50)'),
    revenue: Mock.mock('@float(1000, 20000, 2, 2)'),
  })),

  /** Category distribution (pie) */
  categoryDistribution: [
    { name: '电子产品', value: Mock.mock('@integer(100, 500)') },
    { name: '服装鞋帽', value: Mock.mock('@integer(80, 400)') },
    { name: '食品饮料', value: Mock.mock('@integer(60, 300)') },
    { name: '图书文具', value: Mock.mock('@integer(40, 200)') },
    { name: '其他', value: Mock.mock('@integer(20, 100)') },
  ],

  /** Recent orders */
  recentOrders: Array.from({ length: 10 }, () => ({
    id: Mock.mock('@id'),
    orderNo: 'ORD' + Mock.mock('@datetime("yyyyMMddHHmmss")'),
    customer: Mock.mock('@cname'),
    amount: Mock.mock('@float(100, 9999, 2, 2)'),
    status: Mock.mock('@pick(["pending", "processing", "completed", "cancelled"])'),
    createTime: Mock.mock('@datetime("yyyy-MM-dd HH:mm:ss")'),
  })),
}

export default [
  {
    url: '/api/dashboard/kpi',
    method: 'get',
    response: async () => {
      await delay()
      return success(dashboardData.kpi)
    },
  },
  {
    url: '/api/dashboard/weekly-trend',
    method: 'get',
    response: async () => {
      await delay()
      return success(dashboardData.weeklyTrend)
    },
  },
  {
    url: '/api/dashboard/category-distribution',
    method: 'get',
    response: async () => {
      await delay()
      return success(dashboardData.categoryDistribution)
    },
  },
  {
    url: '/api/dashboard/recent-orders',
    method: 'get',
    response: async () => {
      await delay()
      return success(dashboardData.recentOrders)
    },
  },
] as MockMethod[]

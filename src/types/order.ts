export interface Order {
  id: string
  orderNo: string
  customerName: string
  amount: number
  status: OrderStatus
  createTime: string
}

export type OrderStatus = 0 | 1 | 2 | 3

export interface OrderQuery {
  page: number
  pageSize: number
  keyword?: string
  status?: number
}

export interface OrderStatusCount {
  pending: number
  paid: number
  shipped: number
  completed: number
}

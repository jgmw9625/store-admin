import type { Order, OrderDetail, OrderStatus } from '@/entities'

export type GetOrderListParams = {
  // pageSize 最大 50
  page: number
  pageSize: number
  status?: OrderStatus
  // 以下兩個皆為模糊搜尋，最多 20 字
  orderNo?: string
  // 取貨人手機
  phone?: string
}

export type GetOrderListResponse = {
  items: Order[]
  total: number
}

// PENDING 只會在下單時產生，不能改回去
export type NextOrderStatus = Exclude<OrderStatus, 'PENDING'>

export type IOrderService = {
  getOrderList(params: GetOrderListParams): Promise<GetOrderListResponse>
  getOrder(orderNo: Order['orderNo']): Promise<OrderDetail>
  // 目前狀態無法轉換時回 409。改成 CANCELLED 時後端會把庫存加回去
  updateOrderStatus(
    orderNo: Order['orderNo'],
    status: NextOrderStatus
  ): Promise<void>
}

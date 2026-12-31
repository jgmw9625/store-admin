// PENDING 待備貨、READY 可取貨、COMPLETED 已取貨付款、CANCELLED 已取消
export const ORDER_STATUSES = [
  'PENDING',
  'READY',
  'COMPLETED',
  'CANCELLED',
] as const

export type OrderStatus = (typeof ORDER_STATUSES)[number]

export type Order = {
  // 訂單編號，也是 API 的識別碼
  orderNo: string
  status: OrderStatus
  // 新台幣，整數
  totalAmount: number
  pickupName: string
  pickupPhone: string
  createdAt: Date
}

export type OrderItem = {
  goodsId: number
  // 下單當時的名稱與單價
  name: string
  price: number
  quantity: number
}

export type OrderDetail = Order & {
  note: string | null
  completedAt: Date | null
  cancelledAt: Date | null
  items: OrderItem[]
  // 下單的會員
  member: {
    name: string
    email: string
  }
}

import type { OrderStatus } from '@/entities'

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING: '待備貨',
  READY: '可取貨',
  COMPLETED: '已完成',
  CANCELLED: '已取消',
}

// el-tag 的顏色
export const ORDER_STATUS_TAG_TYPE: Record<
  OrderStatus,
  'warning' | 'primary' | 'success' | 'info'
> = {
  PENDING: 'warning',
  READY: 'primary',
  COMPLETED: 'success',
  CANCELLED: 'info',
}

// 搜尋條件。文字為空字串、未選狀態為 undefined 代表不篩選
export type OrderSearchForm = {
  orderNo: string
  phone: string
  status: OrderStatus | undefined
}

// 後端的限制
export const ORDER_KEYWORD_MAX_LENGTH = 20

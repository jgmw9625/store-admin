import type { GetOrderListParams, IOrderService } from '../order'
import { request, type ApiResponse } from '../utils/fetch-request'
import type { Order, OrderDetail, OrderItem } from '@/entities'

// 後端訂單資料：日期為 ISO 8601 字串
type OrderDto = {
  orderNo: Order['orderNo']
  status: Order['status']
  totalAmount: number
  pickupName: string
  pickupPhone: string
  createdAt: string
}

type OrderDetailDto = OrderDto & {
  note: string | null
  completedAt: string | null
  cancelledAt: string | null
  items: OrderItem[]
  member: OrderDetail['member']
}

const toDate = (value: string | null): Date | null => {
  if (!value) return null
  return new Date(value)
}

// 把後端資料轉成畫面用的資料
const toOrder = (dto: OrderDto): Order => {
  return {
    orderNo: dto.orderNo,
    status: dto.status,
    totalAmount: dto.totalAmount,
    pickupName: dto.pickupName,
    pickupPhone: dto.pickupPhone,
    createdAt: new Date(dto.createdAt),
  }
}

const toSearchParams = (params: GetOrderListParams): URLSearchParams => {
  const search = new URLSearchParams()

  // 分頁一定要傳
  search.set('page', String(params.page))
  search.set('pageSize', String(params.pageSize))

  // 搜尋條件有填才傳
  if (params.status) search.set('status', params.status)
  if (params.orderNo) search.set('orderNo', params.orderNo)
  if (params.phone) search.set('phone', params.phone)

  return search
}

export class OrderService implements IOrderService {
  getOrderList: IOrderService['getOrderList'] = async (params) => {
    const res = await request<
      ApiResponse<{ items: OrderDto[]; total: number }>
    >(`/orders?${toSearchParams(params).toString()}`, {
      method: 'GET',
      auth: true,
    })
    return { items: res.data.items.map(toOrder), total: res.data.total }
  }

  getOrder: IOrderService['getOrder'] = async (orderNo) => {
    const res = await request<ApiResponse<{ item: OrderDetailDto }>>(
      `/orders/${encodeURIComponent(orderNo)}`,
      { method: 'GET', auth: true }
    )
    const item = res.data.item
    return {
      ...toOrder(item),
      note: item.note,
      completedAt: toDate(item.completedAt),
      cancelledAt: toDate(item.cancelledAt),
      items: item.items,
      member: item.member,
    }
  }

  updateOrderStatus: IOrderService['updateOrderStatus'] = async (
    orderNo,
    status
  ) => {
    await request<{ success: true }>(
      `/orders/${encodeURIComponent(orderNo)}/status`,
      { method: 'PUT', auth: true, body: JSON.stringify({ status }) }
    )
  }
}

export const orderService: IOrderService = new OrderService()

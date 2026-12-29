import type { Goods, GoodsStatus } from '@/entities'

export type GetGoodsListParams = {
  // pageSize 最大 50
  page: number
  pageSize: number
  id?: string
  // 名稱模糊搜尋
  name?: string
  status?: GoodsStatus
  // 價格區間（新台幣整數，含邊界），可只傳一邊
  minPrice?: number
  maxPrice?: number
}

export type GetGoodsListResponse = {
  items: Goods[]
  total: number
}

export type CreateGoodsParams = {
  name: string
  // 新台幣，整數
  price: number
  // 初始庫存
  stock: number
}

// 編輯不含庫存：庫存會隨訂單變動，直接覆蓋會造成超賣，要調整請用 adjustGoodsStock
export type UpdateGoodsParams = {
  name: string
  // 新台幣，整數
  price: number
}

export type AdjustGoodsStockParams = {
  // 非 0 整數：正數增加、負數減少
  delta: number
  reason?: string
}

export type IGoodsService = {
  getGoodsList(params: GetGoodsListParams): Promise<GetGoodsListResponse>
  createGoods(params: CreateGoodsParams): Promise<{ id: Goods['id'] }>
  updateGoods(id: Goods['id'], params: UpdateGoodsParams): Promise<void>
  // 以增減量調整庫存（原子操作），回傳調整後的最新庫存。調整後會小於 0 時回 409
  adjustGoodsStock(
    id: Goods['id'],
    params: AdjustGoodsStockParams
  ): Promise<{ stock: number }>
  // 上架／下架。狀態已被其他人變更時回 409
  updateGoodsStatus(id: Goods['id'], status: GoodsStatus): Promise<void>
}

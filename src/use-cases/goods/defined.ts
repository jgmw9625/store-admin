import type { GoodsStatus } from '@/entities'

export const GOODS_STATUS_LABEL: Record<GoodsStatus, string> = {
  ENABLED: '上架',
  DISABLED: '下架',
}

// 商品列表的搜尋條件。文字為空字串、未選狀態為 undefined 代表不篩選
export type GoodsSearchForm = {
  id: string
  name: string
  status: GoodsStatus | undefined
}

// 調整庫存的表單資料。數量尚未輸入時為 null
export type AdjustStockForm = {
  mode: 'increase' | 'decrease'
  quantity: number | null
  reason: string
}

// 新增／編輯商品的表單資料。數字欄位尚未輸入時為 null
export type GoodsForm = {
  name: string
  price: number | null
  stock: number | null
}

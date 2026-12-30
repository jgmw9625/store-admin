import type { GoodsStatus } from '@/entities'

export const GOODS_STATUS_LABEL: Record<GoodsStatus, string> = {
  ENABLED: '上架',
  DISABLED: '下架',
}

// 商品列表的搜尋條件。文字為空字串、未選狀態為 undefined、價格為 null 代表不篩選
export type GoodsSearchForm = {
  id: string
  name: string
  status: GoodsStatus | undefined
  // 價格區間（含邊界），可只填一邊
  minPrice: number | null
  maxPrice: number | null
}

// 後端的限制：id 為正整數、名稱最多 200 字
export const GOODS_ID_PATTERN = /^[1-9]\d*$/
export const GOODS_NAME_MAX_LENGTH = 200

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
  imageUrl: string | null
}

// 商品圖片限制
export const GOODS_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const GOODS_IMAGE_MAX_SIZE = 5 * 1024 * 1024

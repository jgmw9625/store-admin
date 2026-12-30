export const GOODS_STATUSES = ['ENABLED', 'DISABLED'] as const

export type GoodsStatus = (typeof GOODS_STATUSES)[number]

export type Goods = {
  id: number
  name: string
  // 新台幣，整數
  price: number
  stock: number
  status: GoodsStatus
  // Cloudinary 圖片網址，沒有圖片為 null
  imageUrl: string | null
  updatedAt: Date
}

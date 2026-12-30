import type { CreateGoodsParams } from '@/services/goods'
import type { GoodsForm } from './defined'

export type ToEntity = (form: GoodsForm) => CreateGoodsParams | undefined

/**
 * 表單資料 -> 送給 service 的商品資料。
 * 必填的數字欄位仍為空時回傳 undefined，呼叫端必須處理，不會送出不完整的資料。
 */
export const toEntity: ToEntity = (form) => {
  const { price, stock, imageUrl } = form
  if (price === null || stock === null) return undefined

  return { name: form.name.trim(), price, stock, imageUrl }
}

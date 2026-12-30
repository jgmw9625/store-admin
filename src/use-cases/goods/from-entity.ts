import type { Goods } from '@/entities'
import type { GoodsForm } from './defined'
import { getEmptyFormData } from './get-empty-form-data'

export type FromEntity = (goods: Goods | null) => GoodsForm

/** 商品 entity -> 表單資料。傳入 null（新增）回傳空表單。 */
export const fromEntity: FromEntity = (goods) => {
  if (!goods) return getEmptyFormData()

  return {
    name: goods.name,
    price: goods.price,
    stock: goods.stock,
    imageUrl: goods.imageUrl,
  }
}

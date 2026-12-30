import type { GoodsForm } from './defined'

export const getEmptyFormData = (): GoodsForm => ({
  name: '',
  price: null,
  stock: null,
  imageUrl: null,
})

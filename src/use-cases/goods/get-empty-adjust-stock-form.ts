import type { AdjustStockForm } from './defined'

export const getEmptyAdjustStockForm = (): AdjustStockForm => ({
  mode: 'increase',
  quantity: null,
  reason: '',
})

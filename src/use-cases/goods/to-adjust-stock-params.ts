import type { AdjustGoodsStockParams } from '@/services/goods'
import type { AdjustStockForm } from './defined'

/**
 * 調整庫存表單 -> 送給 service 的增減量（減少為負數）。
 * 數量未填時回傳 undefined，呼叫端必須處理。
 */
export const toAdjustStockParams = (
  form: AdjustStockForm
): AdjustGoodsStockParams | undefined => {
  if (form.quantity === null) return undefined

  return {
    delta: form.mode === 'increase' ? form.quantity : -form.quantity,
    reason: form.reason.trim() || undefined,
  }
}

import type { SaveEventParams } from '@/services/event'
import type { EventForm } from './defined'

export type ToEntity = (form: EventForm) => SaveEventParams | undefined

/**
 * 表單資料 -> 送給 service 的活動資料。
 * 必填值仍為空（活動時間未選）時回傳 undefined，呼叫端必須處理，不會送出不完整的資料。
 * 文字會去除前後空白；空的地點視為未提供。
 */
export const toEntity: ToEntity = (form) => {
  const { dateTimeRange: range } = form
  if (!range) return undefined

  return {
    title: form.title.trim(),
    description: form.description.trim(),
    location: form.location.trim() || undefined,
    startDateTime: range[0],
    endDateTime: range[1],
  }
}

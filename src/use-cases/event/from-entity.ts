import type { Event } from '@/entities'
import type { EventForm } from './defined'
import { getEmptyFormData } from './get-empty-form-data'

export type FromEntity = (event: Event | null) => EventForm

/**
 * 活動 entity -> 表單資料。
 * 傳入 null（新增）回傳空表單；entity 的 location 為 null 時，表單以空字串表示。
 */
export const fromEntity: FromEntity = (event) => {
  if (!event) return getEmptyFormData()

  return {
    title: event.title,
    description: event.description,
    location: event.location ?? '',
    // 複製日期，避免表單修改到 entity 的 Date 物件
    dateTimeRange: [new Date(event.startDateTime), new Date(event.endDateTime)],
  }
}

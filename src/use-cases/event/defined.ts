import type { EventStatus } from '@/entities'

export const EVENT_STATUS_LABEL: Record<EventStatus, string> = {
  ENABLED: '啟用',
  DISABLED: '停用',
}

// 新增／編輯活動的表單資料。欄位可能為空：文字為空字串，活動時間尚未選擇為 null
export type EventForm = {
  title: string
  description: string
  location: string
  dateTimeRange: [Date, Date] | null
}

// 活動列表的搜尋條件：搜尋列表單的內容，也是列表目前套用的條件。
// 文字為空字串、未選狀態為 undefined、未選區間為 null 代表不篩選
export type EventSearchForm = {
  id: string
  title: string
  status: EventStatus | undefined
  // 活動「開始時間」的區間
  dateTimeRange: [Date, Date] | null
}

export const SEARCH_DEBOUNCE_MS = 500

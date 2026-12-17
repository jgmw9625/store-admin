// 與後端 shop-backend 的 events 資料表一致
export const EVENT_STATUSES = ['ENABLED', 'DISABLED'] as const

export type EventStatus = (typeof EVENT_STATUSES)[number]

export type Event = {
  id: number
  title: string
  description: string
  location: string | null
  status: EventStatus
  startDateTime: Date
  endDateTime: Date
}

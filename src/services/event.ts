import type { Event, EventStatus } from '@/entities'

export type GetEventsParams = {
  // 後端限制：最大 50
  page: number
  pageSize: number
  id?: string
  // 名稱模糊搜尋
  title?: string
  status?: EventStatus
  // 活動「開始時間」落在此區間內即符合（兩者需同時提供）
  startFrom?: Date
  startTo?: Date
}

export type GetEventsResponse = {
  items: Event[]
  total: number
}

export type SaveEventParams = {
  title: string
  description: string
  // 空字串或未提供代表無地點
  location?: string
  startDateTime: Date
  endDateTime: Date
}

export type IEventService = {
  getEvents(params: GetEventsParams): Promise<GetEventsResponse>
  getEvent(id: Event['id']): Promise<Event>
  createEvent(params: SaveEventParams): Promise<{ id: Event['id'] }>
  // 啟用中（ENABLED）的活動不能修改，後端會回 409
  updateEvent(id: Event['id'], params: SaveEventParams): Promise<void>
  // 啟用／停用。狀態已被其他人變更時後端回 409
  updateEventStatus(id: Event['id'], status: EventStatus): Promise<void>
}

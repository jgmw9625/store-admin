import type { GetEventsParams, IEventService, SaveEventParams } from '../event'
import { request } from '../utils/fetch-request'
import type { Event } from '@/entities'

// 後端成功回應的外層格式
type ApiResponse<T> = { success: true; data: T }

// 後端活動資料：日期為 ISO 8601 字串
type EventDto = Omit<Event, 'startDateTime' | 'endDateTime'> & {
  startAt: string
  endAt: string
}

// 日期與字串的轉換都集中在這裡，畫面與 composable 只處理 Date
const toEvent = ({ startAt, endAt, ...rest }: EventDto): Event => ({
  ...rest,
  startDateTime: new Date(startAt),
  endDateTime: new Date(endAt),
})

const toSearchParams = (params: GetEventsParams): URLSearchParams => {
  const { startFrom, startTo, ...rest } = params
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(rest)) {
    if (value !== undefined && value !== '') search.set(key, String(value))
  }
  if (startFrom) search.set('startFrom', startFrom.toISOString())
  if (startTo) search.set('startTo', startTo.toISOString())
  return search
}

const toRequestBody = (params: SaveEventParams): string =>
  JSON.stringify({
    title: params.title,
    description: params.description,
    location: params.location,
    startAt: params.startDateTime.toISOString(),
    endAt: params.endDateTime.toISOString(),
  })

export class EventService implements IEventService {
  getEvents: IEventService['getEvents'] = async (params) => {
    const res = await request<
      ApiResponse<{ items: EventDto[]; total: number }>
    >(`/events?${toSearchParams(params).toString()}`, {
      method: 'GET',
      auth: true,
    })
    return { items: res.data.items.map(toEvent), total: res.data.total }
  }

  getEvent: IEventService['getEvent'] = async (id) => {
    const res = await request<ApiResponse<{ item: EventDto }>>(
      `/events/${id}`,
      { method: 'GET', auth: true }
    )
    return toEvent(res.data.item)
  }

  createEvent: IEventService['createEvent'] = async (params) => {
    const res = await request<ApiResponse<{ id: Event['id'] }>>('/events', {
      method: 'POST',
      auth: true,
      body: toRequestBody(params),
    })
    return res.data
  }

  updateEvent: IEventService['updateEvent'] = async (id, params) => {
    await request<{ success: true }>(`/events/${id}`, {
      method: 'PATCH',
      auth: true,
      body: toRequestBody(params),
    })
  }

  updateEventStatus: IEventService['updateEventStatus'] = async (
    id,
    status
  ) => {
    await request<{ success: true }>(`/events/${id}/status`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify({ status }),
    })
  }
}

export const eventService: IEventService = new EventService()

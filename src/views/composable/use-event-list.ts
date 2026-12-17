import { reactive, ref } from 'vue'
import { EVENT_STATUSES } from '@/entities/event'
import type { Event, EventStatus } from '@/entities'
import {
  compactQuery,
  decodeDateRange,
  decodePositiveInt,
  encodeDateRange,
  getQueryString,
  useQuery,
  type QueryCodec,
} from '@/views/composable/use-query'
import { eventService } from '@/services'
import type { GetEventsParams } from '@/services/event'
import type { EventSearchForm } from '@/use-cases/event/defined'
import {
  PAGE_SIZES,
  DEFAULT_PAGE_SIZE,
  DEFAULT_PAGE,
} from '@/use-cases/pagination'
import { ElMessage } from 'element-plus'

const decodeStatus = (raw: string | undefined): EventStatus | undefined =>
  EVENT_STATUSES.find((status) => status === raw)

// 記在網址 query 的內容：搜尋條件與分頁
type EventListQuery = EventSearchForm & {
  page: number
  pageSize: number
}

const eventListQueryCodec: QueryCodec<EventListQuery> = {
  // 網址上的欄位名稱（日期區間在網址叫 range）
  keys: ['id', 'title', 'status', 'range', 'page', 'pageSize'],
  decode: (query) => {
    const pageSize = decodePositiveInt(
      getQueryString(query, 'pageSize'),
      DEFAULT_PAGE_SIZE
    )
    return {
      id: getQueryString(query, 'id') ?? '',
      title: getQueryString(query, 'title') ?? '',
      status: decodeStatus(getQueryString(query, 'status')),
      dateTimeRange: decodeDateRange(getQueryString(query, 'range')),
      page: decodePositiveInt(getQueryString(query, 'page'), DEFAULT_PAGE),
      // 網址被改成後端不接受的筆數時退回預設值
      pageSize: PAGE_SIZES.includes(pageSize) ? pageSize : DEFAULT_PAGE_SIZE,
    }
  },
  // 空值與預設值不寫進網址，沒搜尋時網址保持乾淨
  encode: (value) =>
    compactQuery({
      id: value.id.trim(),
      title: value.title.trim(),
      status: value.status,
      range: encodeDateRange(value.dateTimeRange),
      page: value.page === DEFAULT_PAGE ? undefined : String(value.page),
      pageSize:
        value.pageSize === DEFAULT_PAGE_SIZE
          ? undefined
          : String(value.pageSize),
    }),
}

export const useEventList = () => {
  const { fromQuery, replaceQuery } = useQuery(eventListQueryCodec)
  // 進入頁面時由網址還原上次的搜尋條件
  const initial = fromQuery()

  // 列表目前「已套用」的搜尋條件。搜尋列輸入中的內容在 SearchForm 自己持有，
  // 按下搜尋才會套用，換頁、重新載入不會用到尚未送出的輸入
  const query = reactive<EventSearchForm>({
    id: initial.id,
    title: initial.title,
    status: initial.status,
    dateTimeRange: initial.dateTimeRange,
  })
  const pagination = reactive({
    page: initial.page,
    pageSize: initial.pageSize,
    total: 0,
  })

  const events = ref<Event[]>([])
  const isLoading = ref(false)
  const errorMessage = ref('')

  // 避免舊請求較晚回來覆蓋新結果
  let latestRequestId = 0

  const buildParams = (): GetEventsParams => {
    const params: GetEventsParams = {
      page: pagination.page,
      pageSize: pagination.pageSize,
    }
    if (query.id.trim()) params.id = query.id.trim()
    if (query.title.trim()) params.title = query.title.trim()
    if (query.status) params.status = query.status
    if (query.dateTimeRange) {
      const [start, end] = query.dateTimeRange
      const endOfDay = new Date(end)
      endOfDay.setHours(23, 59, 59, 999)
      params.startFrom = start
      params.startTo = endOfDay
    }
    return params
  }

  const fetchEvents = async () => {
    const requestId = ++latestRequestId
    isLoading.value = true
    errorMessage.value = ''
    // 每次查詢（搜尋、換頁、調整每頁筆數）都把條件記到網址
    void replaceQuery({
      ...query,
      page: pagination.page,
      pageSize: pagination.pageSize,
    })
    try {
      const res = await eventService.getEvents(buildParams())
      if (requestId !== latestRequestId) return
      events.value = res.items
      pagination.total = res.total
    } catch (error) {
      if (requestId !== latestRequestId) return
      events.value = []
      pagination.total = 0

      ElMessage.error('載入活動失敗，請稍後再試')
    } finally {
      if (requestId === latestRequestId) isLoading.value = false
    }
  }

  // 以目前已套用的條件從第一頁重新查詢（重新載入、調整每頁筆數、新增後）
  const search = async () => {
    pagination.page = 1
    return fetchEvents()
  }

  // 套用搜尋列送出的新條件並從第一頁查詢
  const searchBy = (criteria: EventSearchForm) => {
    Object.assign(query, criteria)
    return search()
  }

  return {
    query,
    pagination,
    events,
    isLoading,
    errorMessage,
    fetchEvents,
    search,
    searchBy,
  }
}

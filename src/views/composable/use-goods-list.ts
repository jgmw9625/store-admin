import { reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { GOODS_STATUSES } from '@/entities/goods'
import type { Goods, GoodsStatus } from '@/entities'
import {
  compactQuery,
  decodePositiveInt,
  getQueryString,
  useQuery,
  type QueryCodec,
} from '@/views/composable/use-query'
import { goodsService } from '@/services'
import type { GetGoodsListParams } from '@/services/goods'
import type { GoodsSearchForm } from '@/use-cases/goods/defined'
import {
  PAGE_SIZES,
  DEFAULT_PAGE_SIZE,
  DEFAULT_PAGE,
} from '@/use-cases/pagination'

const decodeStatus = (raw: string | undefined): GoodsStatus | undefined =>
  GOODS_STATUSES.find((status) => status === raw)

// 記在網址 query 的內容：搜尋條件與分頁
type GoodsListQuery = GoodsSearchForm & {
  page: number
  pageSize: number
}

const goodsListQueryCodec: QueryCodec<GoodsListQuery> = {
  keys: ['id', 'name', 'status', 'page', 'pageSize'],
  decode: (query) => {
    const pageSize = decodePositiveInt(
      getQueryString(query, 'pageSize'),
      DEFAULT_PAGE_SIZE
    )
    return {
      id: getQueryString(query, 'id') ?? '',
      name: getQueryString(query, 'name') ?? '',
      status: decodeStatus(getQueryString(query, 'status')),
      page: decodePositiveInt(getQueryString(query, 'page'), DEFAULT_PAGE),
      // 網址被改成後端不接受的筆數時退回預設值
      pageSize: PAGE_SIZES.includes(pageSize) ? pageSize : DEFAULT_PAGE_SIZE,
    }
  },
  // 空值與預設值不寫進網址，沒搜尋時網址保持乾淨
  encode: (value) =>
    compactQuery({
      id: value.id.trim(),
      name: value.name.trim(),
      status: value.status,
      page: value.page === DEFAULT_PAGE ? undefined : String(value.page),
      pageSize:
        value.pageSize === DEFAULT_PAGE_SIZE
          ? undefined
          : String(value.pageSize),
    }),
}

export const useGoodsList = () => {
  const { fromQuery, replaceQuery } = useQuery(goodsListQueryCodec)
  // 進入頁面時由網址還原上次的搜尋條件
  const initial = fromQuery()

  // 列表目前「已套用」的搜尋條件。搜尋列輸入中的內容在 SearchForm 自己持有，
  // 按下搜尋才會套用，換頁、重新載入不會用到尚未送出的輸入
  const query = reactive<GoodsSearchForm>({
    id: initial.id,
    name: initial.name,
    status: initial.status,
  })
  const pagination = reactive({
    page: initial.page,
    pageSize: initial.pageSize,
    total: 0,
  })

  const goodsList = ref<Goods[]>([])
  const isLoading = ref(false)

  // 避免舊請求較晚回來覆蓋新結果
  let latestRequestId = 0

  const buildParams = (): GetGoodsListParams => {
    const params: GetGoodsListParams = {
      page: pagination.page,
      pageSize: pagination.pageSize,
    }
    if (query.id.trim()) params.id = query.id.trim()
    if (query.name.trim()) params.name = query.name.trim()
    if (query.status) params.status = query.status
    return params
  }

  const fetchGoodsList = async () => {
    const requestId = ++latestRequestId
    isLoading.value = true
    // 每次查詢（搜尋、換頁、調整每頁筆數）都把條件記到網址
    void replaceQuery({
      ...query,
      page: pagination.page,
      pageSize: pagination.pageSize,
    })
    try {
      const res = await goodsService.getGoodsList(buildParams())
      if (requestId !== latestRequestId) return
      goodsList.value = res.items
      pagination.total = res.total
    } catch {
      if (requestId !== latestRequestId) return
      goodsList.value = []
      pagination.total = 0
      ElMessage.error('載入商品失敗，請稍後再試')
    } finally {
      if (requestId === latestRequestId) isLoading.value = false
    }
  }

  // 以目前已套用的條件從第一頁重新查詢（調整每頁筆數）
  const search = async () => {
    pagination.page = 1
    return fetchGoodsList()
  }

  // 套用搜尋列送出的新條件並從第一頁查詢
  const searchBy = (criteria: GoodsSearchForm) => {
    Object.assign(query, criteria)
    return search()
  }

  return {
    query,
    pagination,
    goodsList,
    isLoading,
    fetchGoodsList,
    search,
    searchBy,
  }
}

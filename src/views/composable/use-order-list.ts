import { reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { ORDER_STATUSES } from '@/entities/order'
import type { Order } from '@/entities'
import {
  compactQuery,
  decodePositiveInt,
  getQueryString,
  useQuery,
  type QueryCodec,
} from '@/views/composable/use-query'
import { orderService } from '@/services'
import type { GetOrderListParams } from '@/services/order'
import type { OrderSearchForm } from '@/use-cases/order/defined'
import {
  PAGE_SIZES,
  DEFAULT_PAGE_SIZE,
  DEFAULT_PAGE,
} from '@/use-cases/pagination'

// 記在網址 query 的內容。手機號碼是個資，刻意不寫進網址
type OrderListQuery = {
  orderNo: string
  status: OrderSearchForm['status']
  page: number
  pageSize: number
}

const orderListQueryCodec: QueryCodec<OrderListQuery> = {
  keys: ['orderNo', 'status', 'page', 'pageSize'],
  decode: (query) => {
    const rawStatus = getQueryString(query, 'status')
    const pageSize = decodePositiveInt(
      getQueryString(query, 'pageSize'),
      DEFAULT_PAGE_SIZE
    )
    return {
      orderNo: getQueryString(query, 'orderNo') ?? '',
      status: ORDER_STATUSES.find((status) => status === rawStatus),
      page: decodePositiveInt(getQueryString(query, 'page'), DEFAULT_PAGE),
      pageSize: PAGE_SIZES.includes(pageSize) ? pageSize : DEFAULT_PAGE_SIZE,
    }
  },
  encode: (value) => {
    let page: string | undefined
    if (value.page !== DEFAULT_PAGE) page = String(value.page)

    let pageSize: string | undefined
    if (value.pageSize !== DEFAULT_PAGE_SIZE) pageSize = String(value.pageSize)

    return compactQuery({
      orderNo: value.orderNo.trim(),
      status: value.status,
      page,
      pageSize,
    })
  },
}

export const useOrderList = () => {
  const { fromQuery, replaceQuery } = useQuery(orderListQueryCodec)
  const initial = fromQuery()

  // 目前「已套用」的搜尋條件
  const query = reactive<OrderSearchForm>({
    orderNo: initial.orderNo,
    phone: '',
    status: initial.status,
  })
  const pagination = reactive({
    page: initial.page,
    pageSize: initial.pageSize,
    total: 0,
  })

  const orderList = ref<Order[]>([])
  const isLoading = ref(false)
  const hasError = ref(false)

  // 避免舊請求較晚回來覆蓋新結果
  let latestRequestId = 0

  const buildParams = (): GetOrderListParams => {
    const params: GetOrderListParams = {
      page: pagination.page,
      pageSize: pagination.pageSize,
    }
    if (query.orderNo.trim()) params.orderNo = query.orderNo.trim()
    if (query.phone.trim()) params.phone = query.phone.trim()
    if (query.status) params.status = query.status
    return params
  }

  const fetchOrderList = async () => {
    const requestId = ++latestRequestId
    isLoading.value = true
    hasError.value = false
    void replaceQuery({
      orderNo: query.orderNo,
      status: query.status,
      page: pagination.page,
      pageSize: pagination.pageSize,
    })
    try {
      const res = await orderService.getOrderList(buildParams())
      if (requestId !== latestRequestId) return
      orderList.value = res.items
      pagination.total = res.total
    } catch {
      if (requestId !== latestRequestId) return
      orderList.value = []
      pagination.total = 0
      hasError.value = true
      ElMessage.error('載入訂單失敗，請稍後再試')
    } finally {
      if (requestId === latestRequestId) isLoading.value = false
    }
  }

  // 以目前已套用的條件從第一頁重新查詢
  const search = async () => {
    pagination.page = 1
    return fetchOrderList()
  }

  // 套用搜尋列送出的新條件並從第一頁查詢
  const searchBy = (criteria: OrderSearchForm) => {
    Object.assign(query, criteria)
    return search()
  }

  return {
    query,
    pagination,
    orderList,
    isLoading,
    hasError,
    fetchOrderList,
    search,
    searchBy,
  }
}

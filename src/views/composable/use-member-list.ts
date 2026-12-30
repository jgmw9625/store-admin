import { reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { MEMBER_STATUSES } from '@/entities/member'
import type { Member } from '@/entities'
import {
  compactQuery,
  decodePositiveInt,
  getQueryString,
  useQuery,
  type QueryCodec,
} from '@/views/composable/use-query'
import { memberService } from '@/services'
import type { GetMemberListParams } from '@/services/member'
import type { MemberSearchForm } from '@/use-cases/member/defined'
import {
  PAGE_SIZES,
  DEFAULT_PAGE_SIZE,
  DEFAULT_PAGE,
} from '@/use-cases/pagination'

// 記在網址 query 的內容。
// 姓名、Email、手機號碼是個資，刻意不寫進網址
type MemberListQuery = {
  status: MemberSearchForm['status']
  page: number
  pageSize: number
}

const memberListQueryCodec: QueryCodec<MemberListQuery> = {
  keys: ['status', 'page', 'pageSize'],
  decode: (query) => {
    const rawStatus = getQueryString(query, 'status')
    const pageSize = decodePositiveInt(
      getQueryString(query, 'pageSize'),
      DEFAULT_PAGE_SIZE
    )
    return {
      status: MEMBER_STATUSES.find((status) => status === rawStatus),
      page: decodePositiveInt(getQueryString(query, 'page'), DEFAULT_PAGE),
      pageSize: PAGE_SIZES.includes(pageSize) ? pageSize : DEFAULT_PAGE_SIZE,
    }
  },
  encode: (value) => {
    let page: string | undefined
    if (value.page !== DEFAULT_PAGE) page = String(value.page)

    let pageSize: string | undefined
    if (value.pageSize !== DEFAULT_PAGE_SIZE) pageSize = String(value.pageSize)

    return compactQuery({ status: value.status, page, pageSize })
  },
}

export const useMemberList = () => {
  const { fromQuery, replaceQuery } = useQuery(memberListQueryCodec)
  const initial = fromQuery()

  // 目前「已套用」的搜尋條件
  const query = reactive<MemberSearchForm>({
    name: '',
    email: '',
    phone: '',
    status: initial.status,
  })
  const pagination = reactive({
    page: initial.page,
    pageSize: initial.pageSize,
    total: 0,
  })

  const memberList = ref<Member[]>([])
  const isLoading = ref(false)
  const hasError = ref(false)

  // 避免舊請求較晚回來覆蓋新結果
  let latestRequestId = 0

  const buildParams = (): GetMemberListParams => {
    const params: GetMemberListParams = {
      page: pagination.page,
      pageSize: pagination.pageSize,
    }
    if (query.name.trim()) params.name = query.name.trim()
    if (query.email.trim()) params.email = query.email.trim()
    if (query.phone.trim()) params.phone = query.phone.trim()
    if (query.status) params.status = query.status
    return params
  }

  const fetchMemberList = async () => {
    const requestId = ++latestRequestId
    isLoading.value = true
    hasError.value = false
    void replaceQuery({
      status: query.status,
      page: pagination.page,
      pageSize: pagination.pageSize,
    })
    try {
      const res = await memberService.getMemberList(buildParams())
      if (requestId !== latestRequestId) return
      memberList.value = res.items
      pagination.total = res.total
    } catch {
      if (requestId !== latestRequestId) return
      memberList.value = []
      pagination.total = 0
      hasError.value = true
      ElMessage.error('載入會員失敗，請稍後再試')
    } finally {
      if (requestId === latestRequestId) isLoading.value = false
    }
  }

  // 以目前已套用的條件從第一頁重新查詢
  const search = async () => {
    pagination.page = 1
    return fetchMemberList()
  }

  // 套用搜尋列送出的新條件並從第一頁查詢
  const searchBy = (criteria: MemberSearchForm) => {
    Object.assign(query, criteria)
    return search()
  }

  return {
    query,
    pagination,
    memberList,
    isLoading,
    hasError,
    fetchMemberList,
    search,
    searchBy,
  }
}

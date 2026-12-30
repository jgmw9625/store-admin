<script setup lang="ts">
import { onMounted, ref } from 'vue'
import {
  ElButton,
  ElMessage,
  ElMessageBox,
  ElPagination,
  ElSwitch,
  ElTable,
  ElTableColumn,
  vLoading,
} from 'element-plus'
import type { Member, MemberStatus } from '@/entities'
import { useMemberList } from '@/views/composable/use-member-list'
import { memberService } from '@/services'
import DetailDialog from './member-view/DetailDialog.vue'
import SearchForm from './member-view/SearchForm.vue'
import { PAGE_SIZES } from '@/use-cases/pagination'
import { HttpError } from '@/services/utils/fetch-request'
import { dateTimeFormat } from '@/utils/date-time-format'

const {
  query,
  pagination,
  memberList,
  isLoading,
  hasError,
  fetchMemberList,
  search,
  searchBy,
} = useMemberList()

// el-table 的 slot 以寬鬆的 DefaultRow 型別傳入 row，實際內容即 memberList 的項目
const asMember = (row: unknown) => row as Member

const formatCreatedAt = (member: Member) =>
  dateTimeFormat({ format: 'yyyy-MM-dd HH:mm', date: member.createdAt })

// 正在切換狀態的會員 id，用來顯示該列開關的 loading 並避免連點
const updatingStatusIds = ref(new Set<Member['id']>())

// el-switch 的 before-change：回傳 true 才會真的切換
const toggleStatus = async (member: Member): Promise<boolean> => {
  if (updatingStatusIds.value.has(member.id)) return false

  let next: MemberStatus = 'ACTIVE'
  if (member.status === 'ACTIVE') next = 'SUSPENDED'

  // 停權會影響會員使用，先確認
  if (next === 'SUSPENDED') {
    try {
      await ElMessageBox.confirm(
        `確定要停權「${member.name}」嗎？`,
        '停權會員',
        {
          type: 'warning',
          confirmButtonText: '停權',
          cancelButtonText: '取消',
        }
      )
    } catch {
      return false
    }
  }

  updatingStatusIds.value.add(member.id)
  try {
    await memberService.updateMemberStatus(member.id, next)
    member.status = next
    return true
  } catch (error) {
    ElMessage.error('切換狀態失敗，請稍後再試')
    // 409：狀態已被其他人變更，重新載入取得最新資料
    if (error instanceof HttpError && error.status === 409) {
      void fetchMemberList()
    }
    return false
  } finally {
    updatingStatusIds.value.delete(member.id)
  }
}

const isShowingDetail = ref(false)
const viewingId = ref<Member['id'] | null>(null)

const openDetail = (member: Member) => {
  viewingId.value = member.id
  isShowingDetail.value = true
}

onMounted(fetchMemberList)
</script>

<template lang="pug">
div(class='flex flex-col gap-4')
  //- 標題
  h1(class='text-[24px]') 會員管理

  //- 搜尋列
  search-form(:initial-value='query', :loading='isLoading', @search='searchBy')

  //- 列表
  el-table(v-loading='isLoading', :data='memberList', row-key='id', stripe)
    template(#empty)
      div(v-if='hasError')
        span 載入失敗
        el-button(link, type='primary', class='ml-2', @click='fetchMemberList') 重新載入
      span(v-else) 查無符合條件的會員
    el-table-column(prop='name', label='姓名', min-width='120')
    el-table-column(prop='email', label='Email', min-width='200')
    el-table-column(prop='phone', label='手機號碼', width='130')
    el-table-column(
      prop='adminNote',
      label='備註',
      min-width='160',
      show-overflow-tooltip
    )
    el-table-column(label='註冊時間', width='170', :formatter='formatCreatedAt')
    el-table-column(label='狀態', width='100')
      template(#default='{ row }')
        el-switch(
          :model-value='row.status === "ACTIVE"',
          inline-prompt,
          :loading='updatingStatusIds.has(row.id)',
          :before-change='() => toggleStatus(asMember(row))'
        )
    el-table-column(label='操作', width='90', fixed='right')
      template(#default='{ row }')
        el-button(link, type='primary', @click='openDetail(asMember(row))') 詳情

  el-pagination(
    v-model:current-page='pagination.page',
    v-model:page-size='pagination.pageSize',
    :total='pagination.total',
    :page-sizes='PAGE_SIZES',
    :disabled='isLoading',
    layout='total, sizes, prev, pager, next',
    class='justify-end',
    @current-change='fetchMemberList',
    @size-change='search'
  )

  detail-dialog(
    v-model='isShowingDetail',
    :member-id='viewingId',
    @saved='fetchMemberList'
  )
</template>

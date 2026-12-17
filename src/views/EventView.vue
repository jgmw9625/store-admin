<script setup lang="ts">
import { onMounted, ref } from 'vue'
import {
  ElAlert,
  ElButton,
  ElPagination,
  ElSwitch,
  ElTable,
  ElTableColumn,
  ElMessage,
  vLoading,
} from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import type { Event, EventStatus } from '@/entities/index.ts'
import { useEventList } from '@/views/composable/use-event-list.ts'
import { eventService } from '@/services'
import { HttpError } from '@/services/utils/fetch-request'
import FormDialog from './event-view/FormDialog.vue'
import SearchForm from './event-view/SearchForm.vue'
import { PAGE_SIZES } from '@/use-cases/pagination'
import { dateTimeFormat } from '@/utils/date-time-format'

const {
  query,
  pagination,
  events,
  isLoading,
  errorMessage,
  fetchEvents,
  search,
  searchBy,
} = useEventList()

const formatDateTime = (date: Date) =>
  dateTimeFormat({ format: 'yyyy-MM-dd HH:mm:ss', date })

const formatPeriod = (event: Event) =>
  `${formatDateTime(event.startDateTime)} ~ ${formatDateTime(event.endDateTime)}`

// el-table 的 slot 以寬鬆的 DefaultRow 型別傳入 row，實際內容即 events 的項目
const asEvent = (row: unknown) => row as Event

const formatLocation = (event: Event) => event.location || '-'

// 正在切換狀態的活動 id，用來顯示該列開關的 loading 並避免連點
const updatingStatusIds = ref(new Set<Event['id']>())

// el-switch 的 before-change：回傳 true 才會真的切換，失敗則維持原狀
const toggleStatus = async (event: Event): Promise<boolean> => {
  if (updatingStatusIds.value.has(event.id)) return false
  const next: EventStatus = event.status === 'ENABLED' ? 'DISABLED' : 'ENABLED'
  updatingStatusIds.value.add(event.id)
  try {
    await eventService.updateEventStatus(event.id, next)
    event.status = next
    return true
  } catch (error) {
    ElMessage.error('切換狀態失敗，請稍後再試')
    // 409：狀態已被其他人變更，重新載入取得最新資料
    if (error instanceof HttpError && error.status === 409) void fetchEvents()
    return false
  } finally {
    updatingStatusIds.value.delete(event.id)
  }
}

const isEditing = ref(false)
const editingEvent = ref<Event | null>(null)
const openEdit = (event: Event) => {
  editingEvent.value = event
  isEditing.value = true
}

// 新增與編輯共用對話框：event 為 null 即新增
const openCreate = () => {
  editingEvent.value = null
  isEditing.value = true
}

// 新增的活動在後端依建立時間倒序排在最前面，所以新增後回到第一頁；編輯則留在原頁
const handleSaved = () => (editingEvent.value ? fetchEvents() : search())

onMounted(fetchEvents)
</script>

<template lang="pug">
div(class='flex flex-col gap-4')
  //- 標題
  h1(class='text-[24px]') 活動管理

  //- 搜尋列
  search-form(:initial-value='query', :loading='isLoading', @search='searchBy')

  //- 新增
  div(class='flex justify-end')
    el-button(type='primary', :icon='Plus', @click='openCreate') 新增活動

  //- 列表
  el-table(v-loading='isLoading', :data='events', row-key='id', stripe)
    template(#empty) 查無符合條件的活動
    el-table-column(prop='id', label='ID', width='80')
    el-table-column(prop='title', label='名稱', min-width='160')
    el-table-column(label='地點', min-width='140', :formatter='formatLocation')
    el-table-column(label='活動時間', min-width='320', :formatter='formatPeriod')
    el-table-column(label='狀態', width='100')
      template(#default='{ row }')
        el-switch(
          :model-value='row.status === "ENABLED"',
          inline-prompt,
          :loading='updatingStatusIds.has(row.id)',
          :before-change='() => toggleStatus(asEvent(row))'
        )
    el-table-column(label='操作', width='100', fixed='right')
      template(#default='{ row }')
        el-button(
          link,
          type='primary',
          :disabled='row.status === "ENABLED"',
          :title='row.status === "ENABLED" ? "啟用中的活動不能修改" : undefined',
          @click='openEdit(asEvent(row))'
        ) 編輯

  el-pagination(
    v-model:current-page='pagination.page',
    v-model:page-size='pagination.pageSize',
    :total='pagination.total',
    :page-sizes='PAGE_SIZES',
    :disabled='isLoading',
    layout='total, sizes, prev, pager, next',
    class='justify-end',
    @current-change='fetchEvents',
    @size-change='search'
  )

  form-dialog(v-model='isEditing', :event='editingEvent', @saved='handleSaved')
</template>

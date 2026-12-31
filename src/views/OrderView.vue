<script setup lang="ts">
import { onMounted, ref } from 'vue'
import {
  ElButton,
  ElMessage,
  ElMessageBox,
  ElPagination,
  ElTable,
  ElTableColumn,
  ElTag,
  vLoading,
} from 'element-plus'
import type { Order } from '@/entities'
import { useOrderList } from '@/views/composable/use-order-list'
import { orderService } from '@/services'
import type { NextOrderStatus } from '@/services/order'
import DetailDialog from './order-view/DetailDialog.vue'
import SearchForm from './order-view/SearchForm.vue'
import {
  ORDER_STATUS_LABEL,
  ORDER_STATUS_TAG_TYPE,
} from '@/use-cases/order/defined'
import { formatPrice } from '@/use-cases/order/format-price'
import { PAGE_SIZES } from '@/use-cases/pagination'
import { HttpError } from '@/services/utils/fetch-request'
import { dateTimeFormat } from '@/utils/date-time-format'

const {
  query,
  pagination,
  orderList,
  isLoading,
  hasError,
  fetchOrderList,
  search,
  searchBy,
} = useOrderList()

// el-table 的 slot 以寬鬆的 DefaultRow 型別傳入 row，實際內容即 orderList 的項目
const asOrder = (row: unknown) => row as Order

const formatCreatedAt = (row: unknown) =>
  dateTimeFormat({
    format: 'yyyy-MM-dd HH:mm',
    date: asOrder(row).createdAt,
  })

const formatTotal = (row: unknown) => formatPrice(asOrder(row).totalAmount)

// 正在變更狀態的訂單編號，避免連點
const updatingOrderNos = ref(new Set<Order['orderNo']>())

const changeStatus = async (
  order: Order,
  next: NextOrderStatus,
  message: string
) => {
  if (updatingOrderNos.value.has(order.orderNo)) return

  // 狀態改了就不能改回來，先確認
  try {
    await ElMessageBox.confirm(message, `訂單 ${order.orderNo}`, {
      type: 'warning',
      confirmButtonText: '確定',
      cancelButtonText: '返回',
    })
  } catch {
    return
  }

  updatingOrderNos.value.add(order.orderNo)
  try {
    await orderService.updateOrderStatus(order.orderNo, next)
    ElMessage.success('訂單狀態已更新')
    void fetchOrderList()
  } catch (error) {
    ElMessage.error('更新訂單狀態失敗，請稍後再試')
    // 409：狀態已被其他人變更（例如會員取消），重新載入取得最新資料
    if (error instanceof HttpError && error.status === 409) {
      void fetchOrderList()
    }
  } finally {
    updatingOrderNos.value.delete(order.orderNo)
  }
}

const markReady = (order: Order) =>
  changeStatus(order, 'READY', '確定已備貨完成，可以讓客人取貨？')

const markCompleted = (order: Order) =>
  changeStatus(order, 'COMPLETED', '確定客人已取貨並付款？')

const cancelOrder = (order: Order) =>
  changeStatus(order, 'CANCELLED', '確定要取消訂單？商品庫存會加回去。')

const isShowingDetail = ref(false)
const viewingOrderNo = ref<Order['orderNo'] | null>(null)

const openDetail = (order: Order) => {
  viewingOrderNo.value = order.orderNo
  isShowingDetail.value = true
}

onMounted(fetchOrderList)
</script>

<template lang="pug">
div(class='flex flex-col gap-4')
  //- 標題
  h1(class='text-[24px]') 訂單管理

  //- 搜尋列
  search-form(:initial-value='query', :loading='isLoading', @search='searchBy')

  //- 列表
  el-table(v-loading='isLoading', :data='orderList', row-key='orderNo', stripe)
    template(#empty)
      div(v-if='hasError')
        span 載入失敗
        el-button(link, type='primary', class='ml-2', @click='fetchOrderList') 重新載入
      span(v-else) 查無符合條件的訂單
    el-table-column(prop='orderNo', label='訂單編號', width='190')
    el-table-column(prop='pickupName', label='取貨人', min-width='120')
    el-table-column(prop='pickupPhone', label='手機號碼', width='130')
    el-table-column(label='金額', width='120', :formatter='formatTotal')
    el-table-column(label='下單時間', width='170', :formatter='formatCreatedAt')
    el-table-column(label='狀態', width='100')
      template(#default='{ row }')
        el-tag(:type='ORDER_STATUS_TAG_TYPE[asOrder(row).status]') {{ ORDER_STATUS_LABEL[asOrder(row).status] }}
    el-table-column(label='操作', width='220', fixed='right')
      template(#default='{ row }')
        el-button(link, type='primary', @click='openDetail(asOrder(row))') 詳情
        el-button(
          v-if='row.status === "PENDING"',
          link,
          type='primary',
          :disabled='updatingOrderNos.has(row.orderNo)',
          @click='markReady(asOrder(row))'
        ) 備貨完成
        el-button(
          v-if='row.status === "READY"',
          link,
          type='success',
          :disabled='updatingOrderNos.has(row.orderNo)',
          @click='markCompleted(asOrder(row))'
        ) 完成取貨
        el-button(
          v-if='row.status === "PENDING" || row.status === "READY"',
          link,
          type='danger',
          :disabled='updatingOrderNos.has(row.orderNo)',
          @click='cancelOrder(asOrder(row))'
        ) 取消訂單

  el-pagination(
    v-model:current-page='pagination.page',
    v-model:page-size='pagination.pageSize',
    :total='pagination.total',
    :page-sizes='PAGE_SIZES',
    :disabled='isLoading',
    layout='total, sizes, prev, pager, next',
    class='justify-end',
    @current-change='fetchOrderList',
    @size-change='search'
  )

  detail-dialog(
    v-if='isShowingDetail',
    v-model='isShowingDetail',
    :order-no='viewingOrderNo'
  )
</template>

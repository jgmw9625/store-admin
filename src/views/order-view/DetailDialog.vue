<script setup lang="ts">
import { ref, watch } from 'vue'
import {
  ElButton,
  ElDescriptions,
  ElDescriptionsItem,
  ElDialog,
  ElTable,
  ElTableColumn,
  vLoading,
} from 'element-plus'
import type { OrderDetail, OrderItem } from '@/entities'
import { orderService } from '@/services'
import { ORDER_STATUS_LABEL } from '@/use-cases/order/defined'
import { formatPrice } from '@/use-cases/order/format-price'
import { dateTimeFormat } from '@/utils/date-time-format'

const props = defineProps<{
  orderNo: string | null
}>()

const visible = defineModel<boolean>({ required: true })

const order = ref<OrderDetail | null>(null)
const isLoading = ref(false)
const errorMessage = ref('')

// 避免前一張訂單的回應較晚回來蓋掉目前的資料
let latestRequestId = 0

const fetchOrder = async () => {
  if (!props.orderNo) return
  const requestId = ++latestRequestId
  order.value = null
  errorMessage.value = ''
  isLoading.value = true
  try {
    const result = await orderService.getOrder(props.orderNo)
    if (requestId !== latestRequestId) return
    order.value = result
  } catch (error) {
    if (requestId !== latestRequestId) return
    errorMessage.value = '載入訂單失敗'
    if (error instanceof Error) errorMessage.value = error.message
  } finally {
    if (requestId === latestRequestId) isLoading.value = false
  }
}

const formatDate = (date: Date) =>
  dateTimeFormat({ format: 'yyyy-MM-dd HH:mm', date })

// el-table 傳入的 row 型別較寬鬆
const asItem = (row: unknown) => row as OrderItem

const formatItemPrice = (row: unknown) => formatPrice(asItem(row).price)

const formatSubtotal = (row: unknown) =>
  formatPrice(asItem(row).price * asItem(row).quantity)
</script>

<template lang="pug">
el-dialog(v-model='visible', title='訂單詳情', width='640px')
  div(v-loading='isLoading', class='flex min-h-40 flex-col gap-4')
    p(v-if='errorMessage', role='alert', class='text-sm text-red-500') {{ errorMessage }}
    el-button(v-if='errorMessage', class='self-start', @click='fetchOrder') 重新載入
    template(v-if='order')
      el-descriptions(:column='1', border)
        el-descriptions-item(label='訂單編號') {{ order.orderNo }}
        el-descriptions-item(label='狀態') {{ ORDER_STATUS_LABEL[order.status] }}
        el-descriptions-item(label='下單會員') {{ order.member.name }}（{{ order.member.email }}）
        el-descriptions-item(label='取貨人') {{ order.pickupName }}
        el-descriptions-item(label='取貨手機') {{ order.pickupPhone }}
        el-descriptions-item(label='訂單備註') {{ order.note ?? '無' }}
        el-descriptions-item(label='下單時間') {{ formatDate(order.createdAt) }}
        el-descriptions-item(v-if='order.completedAt', label='完成時間') {{ formatDate(order.completedAt) }}
        el-descriptions-item(v-if='order.cancelledAt', label='取消時間') {{ formatDate(order.cancelledAt) }}

      h2(class='font-bold') 訂購商品
      el-table(:data='order.items', row-key='goodsId')
        el-table-column(prop='name', label='商品名稱', min-width='180')
        el-table-column(label='單價', width='110', :formatter='formatItemPrice')
        el-table-column(prop='quantity', label='數量', width='80')
        el-table-column(label='小計', width='120', :formatter='formatSubtotal')
      p(class='text-right font-bold') 總金額 {{ formatPrice(order.totalAmount) }}
  template(#footer)
    el-button(@click='visible = false') 關閉
</template>

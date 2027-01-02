<script setup lang="ts">
import { reactive } from 'vue'
import { ElButton, ElInput, ElOption, ElSelect } from 'element-plus'
import { ORDER_STATUSES } from '@/entities/order'
import {
  ORDER_KEYWORD_MAX_LENGTH,
  ORDER_STATUS_LABEL,
  type OrderSearchForm,
} from '@/use-cases/order/defined'

const props = defineProps<{
  // 列表目前套用的條件，作為輸入的初始值
  initialValue: OrderSearchForm
  loading: boolean
}>()

const emit = defineEmits<{
  search: [criteria: OrderSearchForm]
}>()

// 輸入中的草稿：按下搜尋才送出
const form = reactive<OrderSearchForm>({
  orderNo: props.initialValue.orderNo,
  phone: props.initialValue.phone,
  status: props.initialValue.status,
})

const submit = () => {
  emit('search', { ...form })
}
</script>

<template lang="pug">
form(class='flex flex-wrap items-center gap-3', @submit.prevent='submit')
  el-input(
    v-model='form.orderNo',
    placeholder='訂單編號',
    clearable,
    :maxlength='ORDER_KEYWORD_MAX_LENGTH',
    class='w-56!'
  )
  el-input(
    v-model='form.phone',
    placeholder='取貨人手機',
    clearable,
    :maxlength='ORDER_KEYWORD_MAX_LENGTH',
    class='w-40!'
  )
  el-select(v-model='form.status', placeholder='狀態', clearable, class='w-32!')
    el-option(
      v-for='status in ORDER_STATUSES',
      :key='status',
      :label='ORDER_STATUS_LABEL[status]',
      :value='status'
    )
  el-button(type='primary', native-type='submit', :loading='loading') 搜尋
</template>

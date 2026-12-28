<script setup lang="ts">
import { reactive } from 'vue'
import { useThrottleFn } from '@vueuse/core'
import { ElButton, ElInput, ElOption, ElSelect } from 'element-plus'
import { GOODS_STATUSES } from '@/entities/goods'
import {
  GOODS_STATUS_LABEL,
  type GoodsSearchForm,
} from '@/use-cases/goods/defined'
import { SEARCH_DEBOUNCE_MS } from '@/use-cases/event/defined'

const props = defineProps<{
  // 列表目前套用的條件，作為輸入的初始值
  initialValue: GoodsSearchForm
  loading: boolean
}>()

const emit = defineEmits<{
  search: [criteria: GoodsSearchForm]
}>()

// 輸入中的草稿：按下搜尋才送出
const form = reactive<GoodsSearchForm>({ ...props.initialValue })

const submit = useThrottleFn(
  () => {
    emit('search', { ...form })
  },
  SEARCH_DEBOUNCE_MS,
  true,
  true
)
</script>

<template lang="pug">
form(class='flex flex-wrap items-center gap-3', @submit.prevent='submit')
  el-input(v-model='form.id', placeholder='ID', clearable, class='w-32!')
  el-input(v-model='form.name', placeholder='商品名稱', clearable, class='w-48!')
  el-select(v-model='form.status', placeholder='狀態', clearable, class='w-32!')
    el-option(
      v-for='status in GOODS_STATUSES',
      :key='status',
      :label='GOODS_STATUS_LABEL[status]',
      :value='status'
    )
  el-button(type='primary', native-type='submit', :loading='loading') 搜尋
</template>

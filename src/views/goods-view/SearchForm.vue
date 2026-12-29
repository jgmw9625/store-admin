<script setup lang="ts">
import { computed, reactive } from 'vue'
import { useThrottleFn } from '@vueuse/core'
import {
  ElButton,
  ElInput,
  ElInputNumber,
  ElOption,
  ElSelect,
} from 'element-plus'
import { GOODS_STATUSES } from '@/entities/goods'
import {
  GOODS_ID_PATTERN,
  GOODS_NAME_MAX_LENGTH,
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

// 回傳第一個錯誤訊息，沒有錯誤回傳空字串
const errorMessage = computed(() => {
  const id = form.id.trim()
  if (id && !GOODS_ID_PATTERN.test(id)) return 'ID 必須是正整數'

  // 兩個價格都有填才需要比較
  if (form.minPrice === null || form.maxPrice === null) return ''
  if (form.minPrice > form.maxPrice) return '最低價不可大於最高價'

  return ''
})

const submit = useThrottleFn(
  () => {
    if (errorMessage.value) return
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
  el-input(
    v-model='form.name',
    placeholder='商品名稱',
    clearable,
    :maxlength='GOODS_NAME_MAX_LENGTH',
    class='w-48!'
  )
  el-select(v-model='form.status', placeholder='狀態', clearable, class='w-32!')
    el-option(
      v-for='status in GOODS_STATUSES',
      :key='status',
      :label='GOODS_STATUS_LABEL[status]',
      :value='status'
    )
  div(class='flex items-center gap-2')
    el-input-number(
      v-model='form.minPrice',
      placeholder='最低價',
      aria-label='最低價',
      :min='0',
      :precision='0',
      :controls='false',
      class='w-28!'
    )
    span ～
    el-input-number(
      v-model='form.maxPrice',
      placeholder='最高價',
      aria-label='最高價',
      :min='0',
      :precision='0',
      :controls='false',
      class='w-28!'
    )
  el-button(type='primary', native-type='submit', :loading='loading') 搜尋
  p(v-if='errorMessage', role='alert', class='w-full text-sm text-red-500') {{ errorMessage }}
</template>

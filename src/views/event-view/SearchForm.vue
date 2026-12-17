<script setup lang="ts">
import { reactive } from 'vue'
import { useThrottleFn } from '@vueuse/core'
import {
  ElButton,
  ElDatePicker,
  ElInput,
  ElOption,
  ElSelect,
} from 'element-plus'
import { EVENT_STATUSES } from '@/entities/event'
import { useDatePickerPopper } from '@/views/composable/date-picker-popper'
import {
  EVENT_STATUS_LABEL,
  type EventSearchForm,
  SEARCH_DEBOUNCE_MS,
} from '@/use-cases/event/defined'

const { datePickerPopperOptions } = useDatePickerPopper()

const props = defineProps<{
  // 列表目前套用的條件，作為輸入的初始值（例如由網址還原）
  initialValue: EventSearchForm
  loading: boolean
}>()

const emit = defineEmits<{
  search: [criteria: EventSearchForm]
}>()

// 輸入中的草稿：按下搜尋才送出，不會影響列表目前的條件
const form = reactive<EventSearchForm>({
  ...props.initialValue,
  // 複製日期，避免日期選擇器改動到列表條件裡的 Date 物件
  dateTimeRange: props.initialValue.dateTimeRange
    ? [
        new Date(props.initialValue.dateTimeRange[0]),
        new Date(props.initialValue.dateTimeRange[1]),
      ]
    : null,
})

// 搜尋防抖：連續送出只會處理最後一次
const submit = useThrottleFn(
  () => {
    emit('search', {
      ...form,
      dateTimeRange: form.dateTimeRange ? [...form.dateTimeRange] : null,
    })
  },
  SEARCH_DEBOUNCE_MS,
  true,
  true
)
</script>

<template lang="pug">
form(class='flex flex-wrap items-center gap-3', @submit.prevent='submit')
  el-input(v-model='form.id', placeholder='ID', clearable, class='w-32!')
  el-input(v-model='form.title', placeholder='名稱', clearable, class='w-48!')
  el-select(v-model='form.status', placeholder='狀態', clearable, class='w-32!')
    el-option(
      v-for='status in EVENT_STATUSES',
      :key='status',
      :label='EVENT_STATUS_LABEL[status]',
      :value='status'
    )
  el-date-picker(
    v-model='form.dateTimeRange',
    type='datetimerange',
    range-separator='~',
    start-placeholder='選擇活動時間',
    end-placeholder='選擇活動時間',
    class='max-w-100',
    :popper-options='datePickerPopperOptions'
  )
  el-button(type='primary', native-type='submit', :loading='loading') 搜尋
</template>

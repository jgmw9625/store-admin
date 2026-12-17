<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import {
  ElButton,
  ElDatePicker,
  ElDialog,
  ElForm,
  ElFormItem,
  ElInput,
  ElMessage,
  type FormInstance,
  type FormRules,
} from 'element-plus'
import type { Event } from '@/entities'
import { useDatePickerPopper } from '@/views/composable/date-picker-popper'
import { eventService } from '@/services'
import type { EventForm } from '@/use-cases/event/defined'
import { getEmptyFormData } from '@/use-cases/event/get-empty-form-data'
import { fromEntity } from '@/use-cases/event/from-entity'
import { toEntity } from '@/use-cases/event/to-entity'

const props = defineProps<{
  event: Event | null
}>()

const emit = defineEmits<{
  saved: []
}>()

const visible = defineModel<boolean>({ required: true })

const formRef = ref<FormInstance>()
const isSaving = ref(false)
const errorMessage = ref('')

const formData = reactive<EventForm>(getEmptyFormData())

// 欄位限制與後端一致
const rules: FormRules = {
  // whitespace: true：全空白視為未填（後端會先 trim 再檢查）
  title: [
    {
      required: true,
      whitespace: true,
      message: '請輸入活動名稱',
      trigger: 'blur',
    },
    { max: 300, message: '最多 300 字', trigger: 'blur' },
  ],
  description: [
    {
      required: true,
      whitespace: true,
      message: '請輸入活動說明',
      trigger: 'blur',
    },
    { max: 5000, message: '最多 5000 字', trigger: 'blur' },
  ],
  location: [{ max: 200, message: '最多 200 字', trigger: 'blur' }],
  dateTimeRange: [
    {
      required: true,
      type: 'array',
      message: '請選擇活動時間',
      trigger: 'change',
    },
    {
      // 後端要求結束時間必須晚於開始時間
      validator: (_rule, value: [Date, Date] | null, callback) => {
        if (value && value[0] >= value[1]) {
          callback(new Error('結束時間必須晚於開始時間'))
          return
        }
        callback()
      },
      trigger: 'change',
    },
  ],
}

// 未傳入 event 代表新增，傳入則為編輯
const isCreate = computed(() => !props.event)

// 每次開啟時重設表單：編輯帶入目前活動資料，新增則清空
watch(visible, (isOpen) => {
  if (!isOpen) return
  Object.assign(formData, fromEntity(props.event))
  errorMessage.value = ''
  formRef.value?.clearValidate()
})

const save = async () => {
  if (isSaving.value) return
  // 先驗證再轉換：未選時間時要讓表單顯示錯誤提示，不能直接略過
  const valid = await formRef.value?.validate().catch(() => false)
  const params = toEntity(formData)
  if (!valid || !params) return

  isSaving.value = true
  errorMessage.value = ''
  try {
    if (props.event) {
      await eventService.updateEvent(props.event.id, params)
    } else {
      await eventService.createEvent(params)
    }
    ElMessage.success(isCreate.value ? '新增成功' : '編輯成功')
    visible.value = false
    emit('saved')
  } catch (error) {
    ElMessage.error(isCreate.value ? '新增失敗' : '編輯失敗')
    errorMessage.value =
      error instanceof Error
        ? error.message
        : isCreate.value
          ? '新增失敗，請稍後再試'
          : '編輯失敗，請稍後再試'
  } finally {
    isSaving.value = false
  }
}

const { datePickerPopperOptions } = useDatePickerPopper()
</script>

<template lang="pug">
el-dialog(
  v-model='visible',
  :title='isCreate ? "新增活動" : "編輯活動"',
  width='1080px'
)
  el-form(ref='formRef', :model='formData', :rules='rules', label-width='90px')
    el-form-item(v-if='event', label='ID')
      span {{ event.id }}
    el-form-item(label='名稱', prop='title')
      el-input(v-model='formData.title', placeholder='請輸入活動名稱')
    el-form-item(label='說明', prop='description')
      el-input(
        v-model='formData.description',
        type='textarea',
        :rows='4',
        placeholder='請輸入活動說明'
      )
    el-form-item(label='地點', prop='location')
      el-input(v-model='formData.location', placeholder='請輸入活動地點')
    el-form-item(label='活動時間', prop='dateTimeRange')
      el-date-picker(
        v-model='formData.dateTimeRange',
        type='datetimerange',
        range-separator='~',
        start-placeholder='開始時間',
        end-placeholder='結束時間',
        :popper-options='datePickerPopperOptions'
      )
    p(v-if='errorMessage', class='text-sm text-red-500') {{ errorMessage }}
  template(#footer)
    el-button(@click='visible = false') 取消
    el-button(type='primary', :loading='isSaving', @click='save') {{ isCreate ? '新增' : '儲存' }}
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import { ElButton, ElInput, ElOption, ElSelect } from 'element-plus'
import { MEMBER_STATUSES } from '@/entities/member'
import {
  MEMBER_EMAIL_MAX_LENGTH,
  MEMBER_NAME_MAX_LENGTH,
  MEMBER_PHONE_MAX_LENGTH,
  MEMBER_STATUS_LABEL,
  type MemberSearchForm,
} from '@/use-cases/member/defined'

const props = defineProps<{
  // 列表目前套用的條件，作為輸入的初始值
  initialValue: MemberSearchForm
  loading: boolean
}>()

const emit = defineEmits<{
  search: [criteria: MemberSearchForm]
}>()

// 輸入中的草稿：按下搜尋才送出
const form = reactive<MemberSearchForm>({
  name: props.initialValue.name,
  email: props.initialValue.email,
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
    v-model='form.name',
    placeholder='姓名',
    clearable,
    :maxlength='MEMBER_NAME_MAX_LENGTH',
    class='w-40!'
  )
  el-input(
    v-model='form.email',
    placeholder='Email',
    clearable,
    :maxlength='MEMBER_EMAIL_MAX_LENGTH',
    class='w-56!'
  )
  el-input(
    v-model='form.phone',
    placeholder='手機號碼',
    clearable,
    :maxlength='MEMBER_PHONE_MAX_LENGTH',
    class='w-40!'
  )
  el-select(v-model='form.status', placeholder='狀態', clearable, class='w-32!')
    el-option(
      v-for='status in MEMBER_STATUSES',
      :key='status',
      :label='MEMBER_STATUS_LABEL[status]',
      :value='status'
    )
  el-button(type='primary', native-type='submit', :loading='loading') 搜尋
</template>

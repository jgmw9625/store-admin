<script setup lang="ts">
import { ref, watch } from 'vue'
import {
  ElButton,
  ElDescriptions,
  ElDescriptionsItem,
  ElDialog,
  ElEmpty,
  ElInput,
  ElMessage,
  ElTag,
  vLoading,
} from 'element-plus'
import type { MemberAddress, MemberDetail } from '@/entities'
import { memberService } from '@/services'
import {
  MEMBER_NOTE_MAX_LENGTH,
  MEMBER_STATUS_LABEL,
} from '@/use-cases/member/defined'
import { dateTimeFormat } from '@/utils/date-time-format'

const props = defineProps<{
  memberId: string | null
}>()

const emit = defineEmits<{
  saved: []
}>()

const visible = defineModel<boolean>({ required: true })

const member = ref<MemberDetail | null>(null)
const adminNote = ref('')
const isLoading = ref(false)
const isSaving = ref(false)
const errorMessage = ref('')

// 避免前一位會員的回應較晚回來蓋掉目前的資料
let latestRequestId = 0

const fetchMember = async () => {
  if (!props.memberId) return
  const requestId = ++latestRequestId
  member.value = null
  adminNote.value = ''
  errorMessage.value = ''
  isLoading.value = true
  try {
    const result = await memberService.getMember(props.memberId)
    if (requestId !== latestRequestId) return
    member.value = result
    adminNote.value = result.adminNote ?? ''
  } catch (error) {
    if (requestId !== latestRequestId) return
    errorMessage.value = '載入會員資料失敗'
    if (error instanceof Error) errorMessage.value = error.message
  } finally {
    if (requestId === latestRequestId) isLoading.value = false
  }
}

// 每次開啟時重新取得最新資料
watch(visible, (isOpen) => {
  if (isOpen) void fetchMember()
})

const formatDate = (date: Date | null) => {
  if (!date) return '尚未登入'
  return dateTimeFormat({ format: 'yyyy-MM-dd HH:mm', date })
}

const formatAddress = (address: MemberAddress) =>
  `${address.postalCode} ${address.city}${address.addressLine}`

const save = async () => {
  if (isSaving.value || !member.value) return
  isSaving.value = true
  errorMessage.value = ''
  try {
    await memberService.updateMemberNote(
      member.value.id,
      adminNote.value.trim()
    )
    ElMessage.success('備註已儲存')
    visible.value = false
    emit('saved')
  } catch (error) {
    errorMessage.value = '儲存失敗，請稍後再試'
    if (error instanceof Error) errorMessage.value = error.message
  } finally {
    isSaving.value = false
  }
}
</script>

<template lang="pug">
el-dialog(v-model='visible', title='會員詳情', width='640px')
  div(v-loading='isLoading', class='flex min-h-40 flex-col gap-4')
    p(v-if='errorMessage', role='alert', class='text-sm text-red-500') {{ errorMessage }}
    el-button(v-if='!member && errorMessage', class='self-start', @click='fetchMember') 重新載入
    template(v-if='member')
      el-descriptions(:column='1', border)
        el-descriptions-item(label='會員編號') {{ member.id }}
        el-descriptions-item(label='姓名') {{ member.name }}
        el-descriptions-item(label='Email') {{ member.email }}
        el-descriptions-item(label='手機號碼') {{ member.phone }}
        el-descriptions-item(label='狀態') {{ MEMBER_STATUS_LABEL[member.status] }}
        el-descriptions-item(label='註冊時間') {{ formatDate(member.createdAt) }}
        el-descriptions-item(label='最後登入') {{ formatDate(member.lastLoginAt) }}

      h2(class='font-bold') 收件地址
      el-empty(
        v-if='member.addresses.length === 0',
        description='尚未新增收件地址',
        :image-size='60'
      )
      ul(v-else, class='flex flex-col gap-2')
        li(v-for='address in member.addresses', :key='address.id')
          div
            span {{ address.recipient }}（{{ address.phone }}）
            el-tag(v-if='address.isDefault', size='small', class='ml-2') 預設
          div(class='text-gray-500') {{ formatAddress(address) }}

      h2(class='font-bold') 後台備註
      el-input(
        v-model='adminNote',
        type='textarea',
        aria-label='後台備註',
        :rows='3',
        :maxlength='MEMBER_NOTE_MAX_LENGTH',
        show-word-limit,
        placeholder='僅後台可見'
      )
  template(#footer)
    el-button(@click='visible = false') 取消
    el-button(
      type='primary',
      :loading='isSaving',
      :disabled='!member',
      @click='save'
    ) 儲存備註
</template>

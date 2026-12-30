import type { MemberStatus } from '@/entities'

export const MEMBER_STATUS_LABEL: Record<MemberStatus, string> = {
  ACTIVE: '啟用',
  SUSPENDED: '停權',
}

// 搜尋條件。文字為空字串、未選狀態為 undefined 代表不篩選
export type MemberSearchForm = {
  name: string
  email: string
  phone: string
  status: MemberStatus | undefined
}

// 後端的限制
export const MEMBER_NAME_MAX_LENGTH = 50
export const MEMBER_EMAIL_MAX_LENGTH = 100
export const MEMBER_PHONE_MAX_LENGTH = 20
export const MEMBER_NOTE_MAX_LENGTH = 200

export const MEMBER_STATUSES = ['ACTIVE', 'SUSPENDED'] as const

export type MemberStatus = (typeof MEMBER_STATUSES)[number]

export type Member = {
  // 對應後端的 uuid
  id: string
  // 登入帳號，不可重複
  email: string
  name: string
  phone: string
  status: MemberStatus
  // 後台內部備註
  adminNote: string | null
  // 從未登入為 null
  lastLoginAt: Date | null
  createdAt: Date
}

export type MemberAddress = {
  id: number
  recipient: string
  phone: string
  postalCode: string
  city: string
  addressLine: string
  isDefault: boolean
}

// 單一會員詳情：多了收件地址
export type MemberDetail = Member & {
  addresses: MemberAddress[]
}

import type { Member, MemberDetail, MemberStatus } from '@/entities'

export type GetMemberListParams = {
  // pageSize 最大 50
  page: number
  pageSize: number
  // 以下三個皆為模糊搜尋
  name?: string
  email?: string
  phone?: string
  status?: MemberStatus
}

export type GetMemberListResponse = {
  items: Member[]
  total: number
}

export type IMemberService = {
  getMemberList(params: GetMemberListParams): Promise<GetMemberListResponse>
  getMember(id: Member['id']): Promise<MemberDetail>
  // 後台只能修改備註（最多 200 字），傳空字串代表清除
  updateMemberNote(id: Member['id'], adminNote: string): Promise<void>
  // 啟用／停權。狀態已被其他人變更時回 409
  updateMemberStatus(id: Member['id'], status: MemberStatus): Promise<void>
}

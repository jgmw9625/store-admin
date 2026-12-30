import type { GetMemberListParams, IMemberService } from '../member'
import { request, type ApiResponse } from '../utils/fetch-request'
import type { Member, MemberAddress } from '@/entities'

// 後端會員資料：識別碼是 uuid，日期為 ISO 8601 字串
type MemberDto = {
  uuid: string
  email: Member['email']
  name: Member['name']
  phone: Member['phone']
  status: Member['status']
  adminNote: Member['adminNote']
  lastLoginAt: string | null
  createdAt: string
}

type MemberDetailDto = MemberDto & {
  addresses: MemberAddress[]
}

// 把後端資料轉成畫面用的資料
const toMember = (dto: MemberDto): Member => {
  let lastLoginAt: Date | null = null
  if (dto.lastLoginAt) lastLoginAt = new Date(dto.lastLoginAt)

  return {
    id: dto.uuid,
    email: dto.email,
    name: dto.name,
    phone: dto.phone,
    status: dto.status,
    adminNote: dto.adminNote,
    lastLoginAt,
    createdAt: new Date(dto.createdAt),
  }
}

const toSearchParams = (params: GetMemberListParams): URLSearchParams => {
  const search = new URLSearchParams()

  // 分頁一定要傳
  search.set('page', String(params.page))
  search.set('pageSize', String(params.pageSize))

  // 搜尋條件有填才傳
  if (params.name) search.set('name', params.name)
  if (params.email) search.set('email', params.email)
  if (params.phone) search.set('phone', params.phone)
  if (params.status) search.set('status', params.status)

  return search
}

export class MemberService implements IMemberService {
  getMemberList: IMemberService['getMemberList'] = async (params) => {
    const res = await request<
      ApiResponse<{ items: MemberDto[]; total: number }>
    >(`/members?${toSearchParams(params).toString()}`, {
      method: 'GET',
      auth: true,
    })
    return { items: res.data.items.map(toMember), total: res.data.total }
  }

  getMember: IMemberService['getMember'] = async (id) => {
    const res = await request<ApiResponse<{ item: MemberDetailDto }>>(
      `/members/${id}`,
      { method: 'GET', auth: true }
    )
    const item = res.data.item
    return { ...toMember(item), addresses: item.addresses }
  }

  updateMemberNote: IMemberService['updateMemberNote'] = async (
    id,
    adminNote
  ) => {
    await request<{ success: true }>(`/members/${id}`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify({ adminNote }),
    })
  }

  updateMemberStatus: IMemberService['updateMemberStatus'] = async (
    id,
    status
  ) => {
    await request<{ success: true }>(`/members/${id}/status`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify({ status }),
    })
  }
}

export const memberService: IMemberService = new MemberService()

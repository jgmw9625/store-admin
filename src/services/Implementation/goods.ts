import type { GetGoodsListParams, IGoodsService } from '../goods'
import { request, type ApiResponse } from '../utils/fetch-request'
import type { Goods } from '@/entities'

// 後端商品資料：日期為 ISO 8601 字串
type GoodsDto = {
  id: Goods['id']
  name: Goods['name']
  price: Goods['price']
  stock: Goods['stock']
  status: Goods['status']
  imageUrl: Goods['imageUrl']
  updatedAt: string
}

// 把後端資料轉成畫面用的資料：日期字串轉成 Date
const toGoods = (dto: GoodsDto): Goods => {
  return {
    id: dto.id,
    name: dto.name,
    price: dto.price,
    stock: dto.stock,
    status: dto.status,
    imageUrl: dto.imageUrl,
    updatedAt: new Date(dto.updatedAt),
  }
}

const toSearchParams = (params: GetGoodsListParams): URLSearchParams => {
  const search = new URLSearchParams()

  // 分頁一定要傳
  search.set('page', String(params.page))
  search.set('pageSize', String(params.pageSize))

  // 搜尋條件有填才傳
  if (params.id) search.set('id', params.id)
  if (params.name) search.set('name', params.name)
  if (params.status) search.set('status', params.status)

  // 價格可以是 0，所以要用 undefined 判斷
  if (params.minPrice !== undefined) {
    search.set('minPrice', String(params.minPrice))
  }
  if (params.maxPrice !== undefined) {
    search.set('maxPrice', String(params.maxPrice))
  }

  return search
}

export class GoodsService implements IGoodsService {
  getGoodsList: IGoodsService['getGoodsList'] = async (params) => {
    const res = await request<
      ApiResponse<{ items: GoodsDto[]; total: number }>
    >(`/goods?${toSearchParams(params).toString()}`, {
      method: 'GET',
      auth: true,
    })
    return { items: res.data.items.map(toGoods), total: res.data.total }
  }

  createGoods: IGoodsService['createGoods'] = async (params) => {
    const res = await request<ApiResponse<{ id: Goods['id'] }>>('/goods', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(params),
    })
    return res.data
  }

  updateGoods: IGoodsService['updateGoods'] = async (id, params) => {
    await request<{ success: true }>(`/goods/${id}`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify(params),
    })
  }

  adjustGoodsStock: IGoodsService['adjustGoodsStock'] = async (id, params) => {
    const res = await request<ApiResponse<{ stock: number }>>(
      `/goods/${id}/stock`,
      { method: 'POST', auth: true, body: JSON.stringify(params) }
    )
    return res.data
  }

  updateGoodsStatus: IGoodsService['updateGoodsStatus'] = async (
    id,
    status
  ) => {
    await request<{ success: true }>(`/goods/${id}/status`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify({ status }),
    })
  }
}

export const goodsService: IGoodsService = new GoodsService()

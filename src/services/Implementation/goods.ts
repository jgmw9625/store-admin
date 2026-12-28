import type { IGoodsService } from '../goods'
import mockGoods from '../mock/goods.json'
import { HttpError } from '../utils/fetch-request'
import type { Goods, GoodsStatus } from '@/entities'

// 預期的後端商品資料：日期為 ISO 8601 字串
type GoodsDto = Omit<Goods, 'updatedAt'> & { updatedAt: string }

const toGoods = ({ updatedAt, ...rest }: GoodsDto): Goods => ({
  ...rest,
  updatedAt: new Date(updatedAt),
})

// 模擬網路延遲，讓 loading 狀態看得出來
const MOCK_DELAY_MS = 300
const delay = () =>
  new Promise<void>((resolve) => setTimeout(resolve, MOCK_DELAY_MS))

/**
 * 後端 API 完成前的假實作：資料來自 JSON，修改只存在記憶體，重新整理即還原。
 * 之後改成呼叫 request() 的實作即可，介面與畫面不用動。
 */
export class MockGoodsService implements IGoodsService {
  private items: GoodsDto[] = (mockGoods as GoodsDto[]).map((item) => ({
    ...item,
  }))

  getGoodsList: IGoodsService['getGoodsList'] = async ({
    page,
    pageSize,
    id,
    name,
    status,
  }) => {
    await delay()
    const keyword = name?.toLowerCase()
    const matched = this.items.filter(
      (item) =>
        (!id || String(item.id) === id) &&
        (!keyword || item.name.toLowerCase().includes(keyword)) &&
        (!status || item.status === status)
    )
    const start = (page - 1) * pageSize
    return {
      items: matched.slice(start, start + pageSize).map(toGoods),
      total: matched.length,
    }
  }

  // 新增的商品預設為下架，確認資料後再手動上架
  createGoods: IGoodsService['createGoods'] = async (params) => {
    await delay()
    const id = this.items.reduce((max, item) => Math.max(max, item.id), 0) + 1
    // 比照後端依建立時間倒序：新商品放在最前面
    this.items.unshift({
      id,
      ...params,
      status: 'DISABLED',
      updatedAt: new Date().toISOString(),
    })
    return { id }
  }

  updateGoods: IGoodsService['updateGoods'] = async (id, params) => {
    await delay()
    const target = this.items.find((item) => item.id === id)
    if (!target) throw new HttpError('找不到商品', 404)
    Object.assign(target, params, { updatedAt: new Date().toISOString() })
  }

  adjustGoodsStock: IGoodsService['adjustGoodsStock'] = async (
    id,
    { delta }
  ) => {
    await delay()
    const target = this.items.find((item) => item.id === id)
    if (!target) throw new HttpError('找不到商品', 404)
    if (target.stock + delta < 0) throw new HttpError('庫存不足', 409)
    target.stock += delta
    target.updatedAt = new Date().toISOString()
    return { stock: target.stock }
  }

  updateGoodsStatus: IGoodsService['updateGoodsStatus'] = async (
    id: Goods['id'],
    status: GoodsStatus
  ) => {
    await delay()
    const target = this.items.find((item) => item.id === id)
    if (!target) throw new HttpError('找不到商品', 404)
    if (target.status === status) {
      throw new HttpError('商品狀態已被變更', 409)
    }
    target.status = status
    target.updatedAt = new Date().toISOString()
  }
}

export const goodsService: IGoodsService = new MockGoodsService()

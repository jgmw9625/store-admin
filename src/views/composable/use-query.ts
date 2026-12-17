import { useRoute, useRouter } from 'vue-router'
import type { LocationQuery, LocationQueryRaw } from 'vue-router'

/**
 * 外部帶入資料 T 與路由 query 之間的轉換規則，由各頁自行提供。
 * - keys：此 codec 負責的 query 欄位，寫回網址時只會動這些欄位
 * - encode：T -> query 物件（不需要寫進網址的欄位請省略）
 * - decode：query -> T（缺漏或格式錯誤時由 codec 決定預設值）
 */
export type QueryCodec<T> = {
  keys: readonly string[]
  encode(value: T): LocationQueryRaw
  decode(query: LocationQuery): T
}

/**
 * 把外部帶入的資料 T 與路由 query 互相轉換，讓重新整理、分享連結、
 * 上一頁返回時都能還原狀態。
 *
 * - fromQuery：路由 query -> T
 * - toQuery：T -> query 物件
 * - replaceQuery：把 T 寫回目前路由，只改 codec.keys 內的欄位，不影響其他 query
 */
export const useQuery = <T>(codec: QueryCodec<T>) => {
  const route = useRoute()
  const router = useRouter()
  // 離開頁面後若還有延遲中的請求（例如防抖搜尋），不可改寫到別的頁面的網址
  const ownerPath = route.path

  const fromQuery = (query: LocationQuery = route.query): T =>
    codec.decode(query)

  const toQuery = (value: T): LocationQueryRaw => codec.encode(value)

  const replaceQuery = async (value: T) => {
    const current = router.currentRoute.value
    if (current.path !== ownerPath) return
    const rest = { ...current.query }
    for (const key of codec.keys) delete rest[key]
    await router.replace({ query: { ...rest, ...toQuery(value) } })
  }

  return { fromQuery, toQuery, replaceQuery }
}

/* ---------- 供各頁 codec 組合使用的轉換小工具 ---------- */

/** 取出 query 欄位的第一個字串值（同名重複時取第一個） */
export const getQueryString = (
  query: LocationQuery,
  key: string
): string | undefined => {
  const raw = query[key]
  const first = Array.isArray(raw) ? raw[0] : raw
  return typeof first === 'string' ? first : undefined
}

/** 移除值為 undefined 或空字串的欄位，讓網址只留下有意義的條件 */
export const compactQuery = (
  record: Record<string, string | undefined>
): LocationQueryRaw => {
  const query: Record<string, string> = {}
  for (const [key, value] of Object.entries(record)) {
    if (value) query[key] = value
  }
  return query
}

/** 正整數；格式錯誤、0、負數一律回傳 fallback */
export const decodePositiveInt = (
  raw: string | undefined,
  fallback: number
): number => {
  if (!raw || !/^\d+$/.test(raw)) return fallback
  const value = Number(raw)
  return value > 0 ? value : fallback
}

const pad = (n: number) => String(n).padStart(2, '0')

const encodeDate = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

const decodeDate = (raw: string): Date | undefined => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw)
  if (!match) return undefined
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)
  // 排除 2026-02-31 這類會被自動進位的日期
  return date.getMonth() === month - 1 ? date : undefined
}

/** 日期區間，網址格式 YYYY-MM-DD,YYYY-MM-DD（本地日期，無時區位移） */
export const encodeDateRange = (
  value: [Date, Date] | null
): string | undefined =>
  value ? `${encodeDate(value[0])},${encodeDate(value[1])}` : undefined

export const decodeDateRange = (
  raw: string | undefined
): [Date, Date] | null => {
  if (!raw) return null
  const [start, end, ...rest] = raw.split(',')
  if (!start || !end || rest.length > 0) return null
  const startDate = decodeDate(start)
  const endDate = decodeDate(end)
  if (!startDate || !endDate || startDate > endDate) return null
  return [startDate, endDate]
}

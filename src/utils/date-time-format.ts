const pad = (value: number, length = 2) => String(value).padStart(length, '0')

// 格式代號對照表。要支援新的代號，在這裡加一行即可；代號請使用英文字母
const TOKENS: Record<string, (date: Date) => string> = {
  yyyy: (date) => pad(date.getFullYear(), 4),
  MM: (date) => pad(date.getMonth() + 1), // 大寫是月份，小寫 mm 是分鐘
  dd: (date) => pad(date.getDate()),
  HH: (date) => pad(date.getHours()), // 24 小時制
  mm: (date: Date) => pad(date.getMinutes()),
  ss: (date) => pad(date.getSeconds()),
}

// 由對照表產生比對規則；長的代號排前面，避免被短的代號搶先比對（例如 yyyy 與 yy）
const TOKEN_PATTERN = new RegExp(
  Object.keys(TOKENS)
    .sort((a, b) => b.length - a.length)
    .join('|'),
  'g'
)

// 可使用的輸出格式，要新增格式在這裡加一筆
export const DATE_TIME_FORMATS = [
  'yyyy-MM-dd HH:mm:ss',
  'yyyy-MM-dd HH:mm',
  'yyyy/MM/dd HH:mm:ss',
  'yyyy/MM/dd HH:mm',
] as const

export type DateTimeFormat = (typeof DATE_TIME_FORMATS)[number]

/**
 * 依指定格式輸出本地時間
 *
 * @example dateTimeFormat({ format: 'yyyy-MM-dd HH:mm:ss', date: new Date() }) // 2026-12-27 09:05:03
 */
export const dateTimeFormat = ({
  format,
  date,
}: {
  format: DateTimeFormat
  date: Date
}): string => {
  if (Number.isNaN(date.getTime())) return '-'

  return format.replace(TOKEN_PATTERN, (token: string) => {
    return TOKENS[token]?.(date) ?? token
  })
}

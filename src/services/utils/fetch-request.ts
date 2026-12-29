import type { AccessTokenResponse } from '../credential'
import { notifyAuthExpired, tokenStorage } from './token-storage'

const BASE_URL: string = import.meta.env.VITE_BACKEND_ENDPOINT ?? ''

/** 後端成功回應的外層格式 */
export type ApiResponse<T> = { success: true; data: T }

export class HttpError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message)
    this.name = 'HttpError'
  }
}

export type RequestOptions = RequestInit & {
  /** 為 true 時自動帶入 accessToken，並在 401 時靜默換發後重試一次 */
  auth?: boolean
}

async function rawRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  if (!response.ok) {
    // 嘗試解析後端回傳的錯誤訊息
    const errorData = await response.json().catch(() => null)
    const message =
      errorData?.message || `HTTP 錯誤！狀態碼: ${response.status}`
    throw new HttpError(message, response.status)
  }

  return response.json() as Promise<T>
}

// 同一時間只允許一個換發請求，其餘 401 的請求共用同一個 Promise
let refreshing: Promise<string> | null = null

function refreshAccessToken(): Promise<string> {
  if (refreshing === null || refreshing === undefined) {
    refreshing = (async () => {
      const authToken = tokenStorage.getAuthToken()
      if (!authToken) throw new HttpError('尚未登入', 401)

      const res = await rawRequest<AccessTokenResponse>(
        '/auth/getAccesstoken',
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${authToken}` },
        }
      )
      tokenStorage.setAccessToken(res.accessToken)
      return res.accessToken
    })().finally(() => {
      refreshing = null
    })
  }

  return refreshing
}

function withBearer(options: RequestInit, token: string): RequestInit {
  return {
    ...options,
    headers: { ...options.headers, Authorization: `Bearer ${token}` },
  }
}

/**
 * 統一封裝 fetch 請求與錯誤處理
 * auth: true 時，401 會以 authToken 換發新 accessToken 並重試原請求；
 * 換發失敗代表 authToken 也失效，清空狀態並通知前端導向登入頁。
 */
export async function request<T>(
  endpoint: string,
  { auth = false, ...options }: RequestOptions = {}
): Promise<T> {
  if (!auth) return rawRequest<T>(endpoint, options)

  try {
    // 記憶體沒有 accessToken（例如剛重新整理頁面）時先換發
    const token = tokenStorage.getAccessToken() ?? (await refreshAccessToken())

    try {
      return await rawRequest<T>(endpoint, withBearer(options, token))
    } catch (error) {
      if (!(error instanceof HttpError) || error.status !== 401) throw error

      const newToken = await refreshAccessToken()
      return await rawRequest<T>(endpoint, withBearer(options, newToken))
    }
  } catch (error) {
    // 換發失敗，或重試後仍 401：視為登入失效
    if (error instanceof HttpError && error.status === 401) {
      tokenStorage.clear()
      notifyAuthExpired()
    }
    throw error
  }
}

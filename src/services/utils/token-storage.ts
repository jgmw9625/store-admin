const AUTH_TOKEN_KEY = 'authToken'

// accessToken 只存在記憶體（5 分鐘短效），重新整理頁面後會由 authToken 靜默換發
let accessToken: string | null = null

let authExpiredHandler: (() => void) | null = null

export const tokenStorage = {
  getAuthToken: () => localStorage.getItem(AUTH_TOKEN_KEY),
  setAuthToken: (token: string) => localStorage.setItem(AUTH_TOKEN_KEY, token),

  getAccessToken: () => accessToken,
  setAccessToken: (token: string | null) => {
    accessToken = token
  },

  clear: () => {
    localStorage.removeItem(AUTH_TOKEN_KEY)
    accessToken = null
  },
}

/** 註冊「登入失效」時的處理（例如導向登入頁），避免 service 層直接依賴 router */
export const onAuthExpired = (handler: () => void) => {
  authExpiredHandler = handler
}

export const notifyAuthExpired = () => {
  authExpiredHandler?.()
}

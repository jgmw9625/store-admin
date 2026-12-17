import type { ICredentialService, LoginResponse } from '../credential'
import { request } from '../utils/fetch-request'
import { tokenStorage } from '../utils/token-storage'

export class CredentialService implements ICredentialService {
  // 1. 登入取得 7 天長效 authToken（存 localStorage），並換取 accessToken（存記憶體）
  login: ICredentialService['login'] = async (params) => {
    const res = await request<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(params),
    })

    tokenStorage.setAuthToken(res.authToken)
    const { accessToken } = await this.getAccessToken(res.authToken)
    tokenStorage.setAccessToken(accessToken)
  }

  // 2. 拿 authToken 換取 5 分鐘短效 accessToken
  getAccessToken: ICredentialService['getAccessToken'] = async (authToken) => {
    return request<Awaited<ReturnType<ICredentialService['getAccessToken']>>>(
      '/auth/getAccesstoken',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      }
    )
  }

  // 3. 取得使用者資訊：accessToken 由 request 攔截器自動帶入與換發
  getUserInfo: ICredentialService['getUserInfo'] = async () => {
    return request<Awaited<ReturnType<ICredentialService['getUserInfo']>>>(
      '/auth/userInfo',
      { method: 'GET', auth: true }
    )
  }

  // 4. 登出：目前後端未提供登出 API，僅清除前端 token
  logout: ICredentialService['logout'] = async () => {
    tokenStorage.clear()
  }
}

export const credentialService: ICredentialService = new CredentialService()

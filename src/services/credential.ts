export type LoginResponse = {
  authToken: string
}

export type AccessTokenResponse = {
  accessToken: string
}

export type UserInfo = {
  id: number | string
  email: string
  name: string
  role: 'admin' | 'user'
}

export type ICredentialService = {
  // 7 天長效 authToken
  login(params: { account: string; password: string }): Promise<void>

  // 5 分鐘短效 accessToken
  getAccessToken(
    authToken: LoginResponse['authToken']
  ): Promise<AccessTokenResponse>

  getUserInfo(): Promise<UserInfo>

  // 登出：清除本機 authToken 與記憶體中的 accessToken
  logout(): Promise<void>
}

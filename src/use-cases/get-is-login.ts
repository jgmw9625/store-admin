export type GetIsLogin = () => boolean

export const getIsLogin: GetIsLogin = () => {
  const authToken = localStorage.getItem('authToken')
  const isLogin = !!authToken

  return isLogin
}

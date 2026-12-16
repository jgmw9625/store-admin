import type { NavigationGuardWithThis } from 'vue-router'
import { getIsLogin } from '@/use-cases/get-is-login'

export const loginGuard: NavigationGuardWithThis<undefined> = (
  to,
  _from,
  next
) => {
  // 以長效 authToken 判斷登入狀態；accessToken 失效時由 request 攔截器靜默換發
  const isLogin = getIsLogin()

  // 1. 需要登入但尚未登入 -> 導向登入頁
  if (to.meta.requiresAuth && !isLogin) {
    next({ name: 'login' })
    return
  }

  // 2. 已登入卻還想去登入頁 -> 導回首頁
  if (to.name === 'login' && isLogin) {
    next({ name: 'layout' })
    return
  }

  // 3. 驗證通過 -> 正常放行
  next()
}

import type { Router } from 'vue-router'
import { loginGuard } from './router-guard/login-guard'

export const routerGuard = (router: Router) => {
  router.beforeEach(loginGuard)
}

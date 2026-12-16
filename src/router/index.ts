import { createRouter, createWebHistory } from 'vue-router'
import LayoutView from '@/views/LayoutView.vue'
import LonginView from '@/views/LoginView.vue'
import NotFoundView from '@/views/NotFoundView.vue'
import { routerGuard } from './router-guard'
import { onAuthExpired } from '@/services/utils/token-storage'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'layout',
      component: LayoutView,
      meta: {
        requiresAuth: true, // 需要登入才能訪問
      },
    },
    {
      path: '/login',
      name: 'login',
      component: LonginView,
    },
    // 404 頁面（必須放在 routes 的最後面）
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: NotFoundView,
      meta: {
        requiresAuth: true,
      },
    },
  ],
})

routerGuard(router)

// authToken 也失效時（換發失敗），導向登入頁
onAuthExpired(() => {
  router.push({ name: 'login' })
})
export default router

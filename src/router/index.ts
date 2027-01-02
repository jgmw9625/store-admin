import { createRouter, createWebHistory } from 'vue-router'
import LayoutView from '@/views/LayoutView.vue'
import HomeView from '@/views/HomeView.vue'
import EventView from '@/views/EventView.vue'
import LonginView from '@/views/LoginView.vue'
import NotFoundView from '@/views/NotFoundView.vue'
import GoodsView from '@/views/GoodsView.vue'
import MemberView from '@/views/MemberView.vue'
import OrderView from '@/views/OrderView.vue'
import { routerGuard } from './router-guard'
import { onAuthExpired } from '@/services/utils/token-storage'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'layout',
      component: LayoutView,
      // 以名稱 layout 導向時（登入成功、守衛導回首頁）落在首頁
      redirect: { name: 'home' },
      meta: {
        requiresAuth: true, // 需要登入才能訪問
      },
      children: [
        {
          path: '',
          name: 'home',
          component: HomeView,
        },
        {
          path: 'events',
          name: 'events',
          component: EventView,
        },
        {
          path: 'goods',
          name: 'goods',
          component: GoodsView,
        },
        {
          path: 'members',
          name: 'members',
          component: MemberView,
        },
        {
          path: 'orders',
          name: 'orders',
          component: OrderView,
        },
      ],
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

import { getIsLogin } from '@/use-cases/get-is-login'
import { ref } from 'vue'

export const useIsLogin = () => {
  const isLogin = ref(undefined)

  return {
    isLogin,
  }
}

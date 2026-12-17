<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElButton, ElMessage } from 'element-plus'
import { credentialService } from '@/services'
import AsideBar from './layout-view/AsideBar.vue'

const router = useRouter()

const isCollapsed = ref(false)
const toggleSidebar = () => {
  isCollapsed.value = !isCollapsed.value
}

const isLoggingOut = ref(false)
const logout = async () => {
  if (isLoggingOut.value) return
  isLoggingOut.value = true
  try {
    await credentialService.logout()
    await router.replace({ name: 'login' })
  } catch {
    ElMessage.error('登出失敗，請稍後再試')
  } finally {
    isLoggingOut.value = false
  }
}
</script>

<template lang="pug">
div(class='min-h-screen w-full')
  AsideBar(:collapsed='isCollapsed', @toggle='toggleSidebar')

  div(class='transition-[margin] duration-300', :class='isCollapsed ? "ml-20" : "ml-50"')
    header(
      class='fixed top-0 right-0 z-10 flex h-20 items-center justify-between border-b border-gray-200 bg-white px-6 transition-[left] duration-300',
      :class='isCollapsed ? "left-20" : "left-50"'
    )
      span(class='text-lg font-bold whitespace-nowrap text-blue-950') Store Admin
      el-button(:loading='isLoggingOut', @click='logout') 登出

    main(class='w-full p-6 pt-26')
      RouterView
</template>

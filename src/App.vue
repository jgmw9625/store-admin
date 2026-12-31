<script setup lang="ts">
import { ElConfigProvider, ElMessage } from 'element-plus'
import zhTw from 'element-plus/es/locale/lang/zh-tw'
import { onBeforeMount, ref } from 'vue'
import { awaken } from './services'
import { sleep } from './helpers/sleep'

const isLoadingApi = ref(true)
onBeforeMount(async () => {
  setTimeout(() => {
    if (!isLoadingApi.value) return
    ElMessage.warning({
      message: '免費伺服器喚醒中（初次載入約需 30 秒），感謝您的耐心等候...',
      duration: 20 * 1000,
    })
  }, 3000)

  try {
    await awaken.health()
  } catch {
    // noop
  } finally {
    isLoadingApi.value = false
  }
})
</script>

<template lang="pug">
el-config-provider(:locale='zhTw')
  router-view
</template>

<script setup lang="ts">
import { ElConfigProvider } from 'element-plus'
import zhTw from 'element-plus/es/locale/lang/zh-tw'
</script>

<template lang="pug">
el-config-provider(:locale='zhTw')
  router-view
</template>

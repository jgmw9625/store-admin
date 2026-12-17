<script setup lang="ts">
import type { Component } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import { ElIcon } from 'element-plus'

defineProps<{
  to: RouteLocationRaw
  label: string
  icon: Component
  collapsed: boolean
  // 僅在路由完全相符時高亮（例如首頁 /，避免子頁面也亮）
  exact?: boolean
}>()
</script>

<template lang="pug">
RouterLink(
  :to='to',
  :title='label',
  :active-class='exact ? "" : "bg-white/15"',
  exact-active-class='bg-white/15',
  class='flex h-12 items-center overflow-hidden rounded p-0 whitespace-nowrap text-white hover:bg-white/10'
)
  //- 寬度固定為收合時的連結寬度（w-20 側欄 - px-2 * 2 = 64px），圖示位置不隨展開收合位移
  div(class='flex w-16 shrink-0 items-center justify-center')
    el-icon(:size='20')
      component(:is='icon')
  span(
    class='transition-opacity duration-300',
    :class='collapsed ? "opacity-0" : "opacity-100"',
    :aria-hidden='collapsed'
  ) {{ label }}
</template>

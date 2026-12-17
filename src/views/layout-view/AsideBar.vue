<script setup lang="ts">
import HamburgerButton from './aside-bar/HamburgerButton.vue'

defineProps<{
  collapsed: boolean
}>()

defineEmits<{
  toggle: []
}>()

const menuItems = [{ name: 'events', label: '活動列表' }]
</script>

<template lang="pug">
aside(
  class='fixed top-0 left-0 z-20 h-screen overflow-hidden bg-blue-950 text-white transition-[width] duration-300',
  :class='collapsed ? "w-20" : "w-50"'
)
  div(class='flex h-20 items-center justify-center')
    HamburgerButton(
      class='text-white hover:bg-white/10',
      :collapsed='collapsed',
      @toggle='$emit("toggle")'
    )
  nav(class='flex flex-col gap-1 px-2')
</template>

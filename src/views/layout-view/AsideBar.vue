<script setup lang="ts">
import {
  Calendar,
  Goods,
  HomeFilled,
  List,
  User,
} from '@element-plus/icons-vue'
import AsideNavItem from './aside-bar/AsideNavItem.vue'
import HamburgerButton from './aside-bar/HamburgerButton.vue'

defineProps<{
  collapsed: boolean
}>()

defineEmits<{
  toggle: []
}>()

const menuItems = [
  { name: 'home', label: '首頁', icon: HomeFilled, exact: true },
  { name: 'events', label: '活動管理', icon: Calendar, exact: false },
  { name: 'goods', label: '商品管理', icon: Goods, exact: false },
  { name: 'orders', label: '訂單管理', icon: List, exact: false },
  { name: 'members', label: '會員管理', icon: User, exact: false },
]
</script>

<template lang="pug">
aside(
  class='fixed top-0 left-0 z-20 h-screen overflow-hidden bg-blue-950 text-white transition-[width] duration-300',
  :class='collapsed ? "w-20" : "w-50"'
)
  div(class='flex h-20 items-center pl-5')
    HamburgerButton(
      class='text-white hover:bg-white/10',
      :collapsed='collapsed',
      @toggle='$emit("toggle")'
    )
  nav(class='flex flex-col gap-1 px-2')
    AsideNavItem(
      v-for='item in menuItems',
      :key='item.name',
      :to='{ name: item.name }',
      :label='item.label',
      :icon='item.icon',
      :exact='item.exact',
      :collapsed='collapsed'
    )
</template>

<script setup lang="ts">
defineProps<{
  collapsed: boolean
}>()

const emit = defineEmits<{
  toggle: []
}>()

const handleToggle = () => {
  emit('toggle')
}
</script>

<template lang="pug">
button(
  type='button',
  class='cursor-pointer rounded p-2',
  :aria-label='collapsed ? "展開側欄" : "收合側欄"',
  :aria-expanded='!collapsed',
  @click='handleToggle'
)
  svg(
    class='h-6 w-6',
    viewBox='0 0 24 24',
    fill='none',
    stroke='currentColor',
    stroke-width='2',
    stroke-linecap='round',
    aria-hidden='true'
  )
    path(d='M4 6h16M4 12h16M4 18h16')
</template>

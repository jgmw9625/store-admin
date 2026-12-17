<script setup lang="ts">
import {
  ElForm,
  ElFormItem,
  ElInput,
  ElButton,
  ElMessage,
} from 'element-plus'
import { ref } from 'vue'
import { credentialService } from '@/services'
import { useRouter } from 'vue-router'

const formData = ref({
  account: '',
  password: '',
})

const router = useRouter()
const isLoading = ref(false)
const login = async () => {
  if (isLoading.value) return
  isLoading.value = true
  try {
    await credentialService.login(formData.value)
    await router.push({ name: 'layout' })
  } catch {
    ElMessage.error('登入失敗，請確認帳號密碼')
  } finally {
    isLoading.value = false
  }
}
</script>

<template lang="pug">
div(class='flex min-h-screen w-full flex-col items-center justify-center bg-black')
  h1(class='flex flex-col items-center justify-center pb-5 text-[24px] text-white') Login

  el-form(
    ref='loginForm',
    :model='formData',
    label-width='80px',
    @submit.prevent='login'
  )
    el-form-item(label='帳號')
      el-input(v-model='formData.account', placeholder='請輸入帳號')
    el-form-item(label='密碼')
      el-input(
        v-model='formData.password',
        type='password',
        placeholder='請輸入密碼'
      )
    el-form-item
      el-button(type='primary', native-type='submit', :loading='isLoading') 登入
</template>

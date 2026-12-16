<script setup lang="ts">
import { ElForm, ElFormItem, ElInput, ElButton } from 'element-plus'
import { ref } from 'vue'
import { credentialService } from '@/services'
import { useRouter } from 'vue-router'

const formData = ref({
  account: '',
  password: '',
})

const router = useRouter()
const login = async () => {
  await credentialService.login(formData.value)
  router.push({ name: 'layout' })
}
</script>

<template lang="pug">
div
  h1(class='flex flex-col items-center justify-center pb-5 text-[24px]') Login

  el-form(ref='loginForm', :model='formData', label-width='80px')
    el-form-item(label='帳號')
      el-input(v-model='formData.account', placeholder='請輸入帳號')
    el-form-item(label='密碼')
      el-input(
        v-model='formData.password',
        type='password',
        placeholder='請輸入密碼'
      )
    el-form-item
      el-button(type='primary', @click='login') 登入
</template>

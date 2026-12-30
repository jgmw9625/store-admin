<script setup lang="ts">
import { ref } from 'vue'
import { ElButton, ElImage } from 'element-plus'
import { uploadService } from '@/services'
import {
  GOODS_IMAGE_MAX_SIZE,
  GOODS_IMAGE_TYPES,
} from '@/use-cases/goods/defined'
import { getThumbnailUrl } from '@/utils/cloudinary-thumbnail'

// 目前的圖片網址，null 代表沒有圖片
const imageUrl = defineModel<string | null>({ required: true })
// 讓表單在上傳中時不能送出
const isUploading = defineModel<boolean>('uploading', { required: true })

const inputRef = ref<HTMLInputElement>()
const errorMessage = ref('')

const openFilePicker = () => {
  inputRef.value?.click()
}

const handleChange = async () => {
  const input = inputRef.value
  const file = input?.files?.[0]
  if (!input || !file) return
  // 清掉選取值，同一個檔案才能再選一次
  input.value = ''

  errorMessage.value = ''
  if (!GOODS_IMAGE_TYPES.includes(file.type)) {
    errorMessage.value = '只支援 JPG、PNG、WebP'
    return
  }
  if (file.size > GOODS_IMAGE_MAX_SIZE) {
    errorMessage.value = '圖片不可超過 5 MB'
    return
  }

  isUploading.value = true
  try {
    imageUrl.value = await uploadService.uploadImage({ file, type: 'goods' })
  } catch (error) {
    errorMessage.value = '圖片上傳失敗，請稍後再試'
    if (error instanceof Error) errorMessage.value = error.message
  } finally {
    isUploading.value = false
  }
}
</script>

<template lang="pug">
div(class='flex flex-col items-start gap-2')
  el-image(
    v-if='imageUrl',
    :src='getThumbnailUrl(imageUrl)',
    alt='商品圖片',
    class='h-24 w-24 rounded'
  )
  span(v-else, class='text-sm text-gray-400') 尚未上傳圖片
  input(
    ref='inputRef',
    type='file',
    class='hidden',
    :accept='GOODS_IMAGE_TYPES.join(",")',
    @change='handleChange'
  )
  div
    el-button(:loading='isUploading', @click='openFilePicker') {{ imageUrl ? '更換圖片' : '上傳圖片' }}
    el-button(
      v-if='imageUrl',
      :disabled='isUploading',
      @click='imageUrl = null'
    ) 移除
  p(v-if='errorMessage', role='alert', class='text-sm text-red-500') {{ errorMessage }}
</template>

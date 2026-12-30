<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import {
  ElButton,
  ElDialog,
  ElForm,
  ElFormItem,
  ElInput,
  ElInputNumber,
  ElMessage,
  type FormInstance,
  type FormRules,
} from 'element-plus'
import type { Goods } from '@/entities'
import { goodsService } from '@/services'
import type { GoodsForm } from '@/use-cases/goods/defined'
import { getEmptyFormData } from '@/use-cases/goods/get-empty-form-data'
import { fromEntity } from '@/use-cases/goods/from-entity'
import { toEntity } from '@/use-cases/goods/to-entity'
import ImageUpload from './ImageUpload.vue'

const props = defineProps<{
  goods: Goods | null
}>()

const emit = defineEmits<{
  saved: []
}>()

const visible = defineModel<boolean>({ required: true })

const formRef = ref<FormInstance>()
const isSaving = ref(false)
const errorMessage = ref('')
const isUploading = ref(false)
// 每次開啟換一個 key，上一次還沒傳完的圖片不會套到這次的表單
const openCount = ref(0)

const formData = reactive<GoodsForm>(getEmptyFormData())

const rules: FormRules = {
  // whitespace: true：全空白視為未填
  name: [
    {
      required: true,
      whitespace: true,
      message: '請輸入商品名稱',
      trigger: 'blur',
    },
    { max: 200, message: '最多 200 字', trigger: 'blur' },
  ],
  price: [
    { required: true, type: 'number', message: '請輸入價格', trigger: 'blur' },
  ],
  stock: [
    { required: true, type: 'number', message: '請輸入庫存', trigger: 'blur' },
  ],
}

// 未傳入 goods 代表新增，傳入則為編輯
const isCreate = computed(() => !props.goods)

// 每次開啟時重設表單：編輯帶入目前商品資料，新增則清空
watch(visible, (isOpen) => {
  if (!isOpen) return
  Object.assign(formData, fromEntity(props.goods))
  errorMessage.value = ''
  isUploading.value = false
  openCount.value++
  formRef.value?.clearValidate()
})

const save = async () => {
  if (isSaving.value || isUploading.value) return
  // 先驗證再轉換：未填數字時要讓表單顯示錯誤提示，不能直接略過
  const valid = await formRef.value?.validate().catch(() => false)
  const params = toEntity(formData)
  if (!valid || !params) return

  isSaving.value = true
  errorMessage.value = ''
  try {
    if (props.goods) {
      // 編輯不送庫存
      await goodsService.updateGoods(props.goods.id, {
        name: params.name,
        price: params.price,
        imageUrl: params.imageUrl,
      })
    } else {
      await goodsService.createGoods(params)
    }
    ElMessage.success(isCreate.value ? '新增成功' : '編輯成功')
    visible.value = false
    emit('saved')
  } catch (error) {
    let failMessage = '編輯失敗'
    if (isCreate.value) failMessage = '新增失敗'
    ElMessage.error(failMessage)

    if (error instanceof Error) {
      errorMessage.value = error.message
    } else {
      errorMessage.value = `${failMessage}，請稍後再試`
    }
  } finally {
    isSaving.value = false
  }
}
</script>

<template lang="pug">
el-dialog(v-model='visible', :title='isCreate ? "新增商品" : "編輯商品"', width='560px')
  el-form(ref='formRef', :model='formData', :rules='rules', label-width='90px')
    el-form-item(v-if='goods', label='ID')
      span {{ goods.id }}
    el-form-item(label='名稱', prop='name')
      el-input(v-model='formData.name', placeholder='請輸入商品名稱')
    el-form-item(label='價格', prop='price')
      el-input-number(
        v-model='formData.price',
        :min='0',
        :precision='0',
        :step='10',
        controls-position='right',
        placeholder='請輸入價格'
      )
    el-form-item(label='圖片')
      image-upload(
        :key='openCount',
        v-model='formData.imageUrl',
        v-model:uploading='isUploading'
      )
    el-form-item(v-if='goods', label='庫存')
      div(class='flex flex-col')
        span {{ goods.stock }}
        span(class='text-xs text-red-400') 庫存請用「調整庫存」修改
    el-form-item(v-else, label='初始庫存', prop='stock')
      el-input-number(
        v-model='formData.stock',
        :min='0',
        :precision='0',
        controls-position='right',
        placeholder='請輸入庫存'
      )
    p(v-if='errorMessage', class='text-sm text-red-500') {{ errorMessage }}
  template(#footer)
    el-button(@click='visible = false') 取消
    el-button(
      type='primary',
      :loading='isSaving',
      :disabled='isUploading',
      @click='save'
    ) {{ isCreate ? '新增' : '儲存' }}
</template>

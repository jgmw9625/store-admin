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
  ElRadioButton,
  ElRadioGroup,
  type FormInstance,
  type FormRules,
} from 'element-plus'
import type { Goods } from '@/entities'
import { goodsService } from '@/services'
import { HttpError } from '@/services/utils/fetch-request'
import type { AdjustStockForm } from '@/use-cases/goods/defined'
import { getEmptyAdjustStockForm } from '@/use-cases/goods/get-empty-adjust-stock-form'
import { toAdjustStockParams } from '@/use-cases/goods/to-adjust-stock-params'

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

const formData = reactive<AdjustStockForm>(getEmptyAdjustStockForm())

const rules: FormRules = {
  quantity: [
    { required: true, type: 'number', message: '請輸入數量', trigger: 'blur' },
    {
      // 減少時不能超過目前庫存（僅提示，最終以後端為準）
      validator: (_rule, value: number | null, callback) => {
        if (
          value !== null &&
          formData.mode === 'decrease' &&
          props.goods &&
          value > props.goods.stock
        ) {
          callback(new Error('減少數量不能超過目前庫存'))
          return
        }
        callback()
      },
      trigger: 'change',
    },
  ],
  reason: [{ max: 200, message: '最多 200 字', trigger: 'blur' }],
}

// 預覽調整後的庫存
const afterStock = computed(() => {
  if (!props.goods || formData.quantity === null) return null
  const delta =
    formData.mode === 'increase' ? formData.quantity : -formData.quantity
  return props.goods.stock + delta
})

// 切換增加／減少時重新驗證數量
watch(
  () => formData.mode,
  () => {
    if (formData.quantity !== null)
      void formRef.value?.validateField('quantity')
  }
)

watch(visible, (isOpen) => {
  if (!isOpen) return
  Object.assign(formData, getEmptyAdjustStockForm())
  errorMessage.value = ''
  formRef.value?.clearValidate()
})

const save = async () => {
  if (isSaving.value || !props.goods) return
  const valid = await formRef.value?.validate().catch(() => false)
  const params = toAdjustStockParams(formData)
  if (!valid || !params) return

  isSaving.value = true
  errorMessage.value = ''
  try {
    await goodsService.adjustGoodsStock(props.goods.id, params)
    ElMessage.success('庫存已調整')
    visible.value = false
    emit('saved')
  } catch (error) {
    ElMessage.error('調整庫存失敗')
    if (error instanceof HttpError && error.status === 409) {
      // 庫存已被訂單變動，重新載入取得最新庫存
      errorMessage.value = '庫存不足或已變動，請重新整理後再試'
      emit('saved')
    } else {
      errorMessage.value =
        error instanceof Error ? error.message : '調整庫存失敗，請稍後再試'
    }
  } finally {
    isSaving.value = false
  }
}
</script>

<template lang="pug">
el-dialog(v-model='visible', title='調整庫存', width='480px')
  el-form(ref='formRef', :model='formData', :rules='rules', label-width='90px')
    el-form-item(label='商品')
      span {{ goods?.name }}
    el-form-item(label='目前庫存')
      span {{ goods?.stock }}
    el-form-item(label='調整方式')
      el-radio-group(v-model='formData.mode')
        el-radio-button(value='increase') 增加（進貨）
        el-radio-button(value='decrease') 減少（報廢、盤點）
    el-form-item(label='數量', prop='quantity')
      el-input-number(
        v-model='formData.quantity',
        :min='1',
        :precision='0',
        controls-position='right',
        placeholder='請輸入數量'
      )
    el-form-item(label='調整後庫存')
      span(
        :class='afterStock !== null && afterStock < 0 ? "text-red-500" : ""'
      ) {{ afterStock ?? '-' }}
    el-form-item(label='原因', prop='reason')
      el-input(v-model='formData.reason', placeholder='選填，例如：進貨')
    p(v-if='errorMessage', class='text-sm text-red-500') {{ errorMessage }}
  template(#footer)
    el-button(@click='visible = false') 取消
    el-button(type='primary', :loading='isSaving', @click='save') 確認調整
</template>

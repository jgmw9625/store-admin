<script setup lang="ts">
import { onMounted, ref } from 'vue'
import {
  ElButton,
  ElImage,
  ElPagination,
  ElSwitch,
  ElTable,
  ElTableColumn,
  ElTag,
  ElMessage,
  vLoading,
} from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import type { Goods, GoodsStatus } from '@/entities'
import { useGoodsList } from '@/views/composable/use-goods-list'
import { goodsService } from '@/services'
import { HttpError } from '@/services/utils/fetch-request'
import AdjustStockDialog from './goods-view/AdjustStockDialog.vue'
import FormDialog from './goods-view/FormDialog.vue'
import SearchForm from './goods-view/SearchForm.vue'
import { PAGE_SIZES } from '@/use-cases/pagination'
import { dateTimeFormat } from '@/utils/date-time-format'
import { getThumbnailUrl } from '@/utils/cloudinary-thumbnail'

const {
  query,
  pagination,
  goodsList,
  isLoading,
  fetchGoodsList,
  search,
  searchBy,
} = useGoodsList()

// el-table 的 slot 以寬鬆的 DefaultRow 型別傳入 row，實際內容即 goodsList 的項目
const asGoods = (row: unknown) => row as Goods

const formatPrice = (goods: Goods) =>
  `NT$ ${goods.price.toLocaleString('zh-TW')}`

const formatUpdatedAt = (goods: Goods) =>
  dateTimeFormat({ format: 'yyyy-MM-dd HH:mm:ss', date: goods.updatedAt })

// 正在切換狀態的商品 id，用來顯示該列開關的 loading 並避免連點
const updatingStatusIds = ref(new Set<Goods['id']>())

// el-switch 的 before-change：回傳 true 才會真的切換，失敗則維持原狀
const toggleStatus = async (goods: Goods): Promise<boolean> => {
  if (updatingStatusIds.value.has(goods.id)) return false
  const next: GoodsStatus = goods.status === 'ENABLED' ? 'DISABLED' : 'ENABLED'
  updatingStatusIds.value.add(goods.id)
  try {
    await goodsService.updateGoodsStatus(goods.id, next)
    goods.status = next
    return true
  } catch (error) {
    ElMessage.error('切換狀態失敗，請稍後再試')
    // 409：狀態已被其他人變更，重新載入取得最新資料
    if (error instanceof HttpError && error.status === 409) {
      void fetchGoodsList()
    }
    return false
  } finally {
    updatingStatusIds.value.delete(goods.id)
  }
}

const isEditing = ref(false)
const editingGoods = ref<Goods | null>(null)

// 新增與編輯共用對話框：goods 為 null 即新增
const openCreate = () => {
  editingGoods.value = null
  isEditing.value = true
}
const openEdit = (goods: Goods) => {
  editingGoods.value = goods
  isEditing.value = true
}

// 新增的商品依建立時間倒序排在最前面，所以新增後回到第一頁；編輯則留在原頁
const handleSaved = () => (editingGoods.value ? fetchGoodsList() : search())

const isAdjustingStock = ref(false)
const adjustingGoods = ref<Goods | null>(null)
const openAdjustStock = (goods: Goods) => {
  adjustingGoods.value = goods
  isAdjustingStock.value = true
}

onMounted(fetchGoodsList)
</script>

<template lang="pug">
div(class='flex flex-col gap-4')
  //- 標題
  h1(class='text-[24px]') 商品管理

  //- 搜尋列
  search-form(:initial-value='query', :loading='isLoading', @search='searchBy')

  //- 新增
  div(class='flex justify-end')
    el-button(type='primary', :icon='Plus', @click='openCreate') 新增商品

  //- 列表
  el-table(v-loading='isLoading', :data='goodsList', row-key='id', stripe)
    template(#empty) 查無符合條件的商品
    el-table-column(prop='id', label='ID', width='80')
    el-table-column(label='圖片', width='90')
      template(#default='{ row }')
        el-image(
          v-if='row.imageUrl',
          :src='getThumbnailUrl(row.imageUrl)',
          :preview-src-list='[row.imageUrl]',
          :alt='row.name',
          preview-teleported,
          class='h-12 w-12 rounded'
        )
        span(v-else, class='text-gray-400') －
    el-table-column(prop='name', label='商品名稱', min-width='200')
    el-table-column(label='價格', width='130', :formatter='formatPrice')
    el-table-column(label='庫存', width='160')
      template(#default='{ row }')
        el-tag(v-if='row.stock === 0', type='danger') 缺貨
        span(v-else) {{ row.stock }}

    el-table-column(
      label='更新時間',
      min-width='180',
      :formatter='formatUpdatedAt'
    )
    el-table-column(label='上架', width='100')
      template(#default='{ row }')
        el-switch(
          :model-value='row.status === "ENABLED"',
          inline-prompt,
          :loading='updatingStatusIds.has(row.id)',
          :before-change='() => toggleStatus(asGoods(row))'
        )
    el-table-column(label='操作', width='170', fixed='right')
      template(#default='{ row }')
        el-button(link, type='primary', @click='openEdit(asGoods(row))') 編輯
        el-button(link, type='primary', @click='openAdjustStock(asGoods(row))') 調整庫存

  el-pagination(
    v-model:current-page='pagination.page',
    v-model:page-size='pagination.pageSize',
    :total='pagination.total',
    :page-sizes='PAGE_SIZES',
    :disabled='isLoading',
    layout='total, sizes, prev, pager, next',
    class='justify-end',
    @current-change='fetchGoodsList',
    @size-change='search'
  )

  form-dialog(v-model='isEditing', :goods='editingGoods', @saved='handleSaved')
  adjust-stock-dialog(
    v-model='isAdjustingStock',
    :goods='adjustingGoods',
    @saved='fetchGoodsList'
  )
</template>

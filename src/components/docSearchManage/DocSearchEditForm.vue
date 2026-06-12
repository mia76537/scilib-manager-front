<script setup lang="ts">
import type { CitationRequestDetail } from '@/types/citation'

/** 编辑表单的数据结构 */
type EditFormData = Record<
  string,
  Record<string, { value: number; specificAccessionNumber: string }>
>

defineProps<{
  detailData: CitationRequestDetail | null
  activeCriteriaColumns: { key: string; label: string }[]
  editForm: EditFormData
  submitLoading: boolean
}>()

const emit = defineEmits<{
  cancel: []
  submit: []
}>()
</script>

<template>
  <el-dialog
    :model-value="true"
    title="批量录入检索数据"
    width="85%"
    top="5vh"
    @update:model-value="emit('cancel')"
  >
    <div v-if="detailData?.citationItems?.length">
      <el-table :data="detailData.citationItems" border max-height="500">
        <el-table-column label="论文信息" min-width="250">
          <template #default="{ row }">
            <div class="cell-paper-info">
              <p class="title">{{ row.title }}</p>
              <p class="author">{{ row.authors }}</p>
            </div>
          </template>
        </el-table-column>
        <el-table-column
          v-for="col in activeCriteriaColumns"
          :key="col.key"
          :label="col.label"
          width="180"
        >
          <template #default="{ row }">
            <div class="edit-cell" v-if="editForm[row.id]?.[col.key]">
              <el-input-number
                v-model="editForm[row.id][col.key].value"
                :min="0"
                size="small"
                style="width: 100%"
              />
              <el-input
                v-model="editForm[row.id][col.key].specificAccessionNumber"
                size="small"
                placeholder="入藏号"
                class="mt-1"
              />
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <div v-else class="empty-dialog-hint">
      <el-empty description="暂无文献数据，请先查看详情加载数据" />
    </div>
    <template #footer>
      <el-button @click="emit('cancel')">取消</el-button>
      <el-button type="primary" :loading="submitLoading" @click="emit('submit')"
        >保存全部结果</el-button
      >
    </template>
  </el-dialog>
</template>

<style scoped>
.cell-paper-info .title {
  font-weight: bold;
  margin-bottom: 4px;
}
.cell-paper-info .author {
  color: #909399;
  font-size: 12px;
}
.edit-cell {
  padding: 4px 0;
}
.mt-1 {
  margin-top: 4px;
}
</style>

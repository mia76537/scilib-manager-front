<script setup lang="ts">
import { Search, Plus, View, DocumentCopy } from '@element-plus/icons-vue'
import type { Paper } from '@/types/paper'

defineProps<{
  loading: boolean
  searchQuery: string
  pagedTableData: Paper[]
  currentPage: number
  total: number
}>()

const emit = defineEmits<{
  'update:searchQuery': [value: string]
  search: []
  'update:currentPage': [value: number]
  showCitation: [row: Paper]
  copyCitation: [citation: string]
  download: [row: Paper]
  edit: [row: Paper]
  delete: [row: Paper]
  uploadClick: []
}>()
</script>

<template>
  <el-card shadow="never" class="table-card">
    <div class="custom-header">
      <div class="title-box">
        <div class="main-title">我的文献</div>
      </div>
      <div class="header-main">
        <div class="search-bar">
          <el-input
            :model-value="searchQuery"
            placeholder="搜索我的文献..."
            clearable
            @clear="emit('search')"
            @keyup.enter="emit('search')"
            @update:model-value="(val: string) => emit('update:searchQuery', val)"
          >
            <template #append>
              <el-button :icon="Search" @click="emit('search')" />
            </template>
          </el-input>
          <el-button type="primary" :icon="Plus" @click="emit('uploadClick')" class="upload-btn">
            上传文献
          </el-button>
        </div>

        <el-table :data="pagedTableData" v-loading="loading" border stripe style="margin-top: 15px">
          <el-table-column
            prop="paperName"
            label="文献名称"
            min-width="200"
            show-overflow-tooltip
          />
          <el-table-column label="关键词" min-width="180">
            <template #default="scope">
              <el-tag v-for="kw in scope.row.keyWords" :key="kw" size="small" class="kw-tag">{{
                kw
              }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="引文" width="100" align="center">
            <template #default="scope">
              <el-button
                size="small"
                :icon="View"
                circle
                @click="emit('showCitation', scope.row)"
              />
              <el-button
                size="small"
                :icon="DocumentCopy"
                circle
                @click="emit('copyCitation', scope.row.paperCitation)"
              />
            </template>
          </el-table-column>
          <el-table-column label="操作" width="180" align="center">
            <template #default="scope">
              <el-button size="small" type="primary" link @click="emit('download', scope.row)"
                >下载</el-button
              >
              <el-button size="small" type="primary" link @click="emit('edit', scope.row)"
                >编辑</el-button
              >
              <el-button size="small" type="danger" link @click="emit('delete', scope.row)"
                >删除</el-button
              >
            </template>
          </el-table-column>
        </el-table>

        <div class="pagination-container">
          <el-pagination
            :model-value="currentPage"
            :page-size="10"
            layout="total, prev, pager, next"
            :total="total"
            background
            @update:current-page="(val: number) => emit('update:currentPage', val)"
          />
        </div>
      </div>
    </div>
  </el-card>
</template>

<style scoped>
.table-card {
  margin-bottom: 10px;
  border-radius: 4px;
}
.custom-header {
  display: flex;
}
.title-box {
  width: 40px;
  padding: 20px 10px;
  font-size: 20px;
  font-weight: bold;
  line-height: 1.2;
  border-right: 1px solid #f0f0f0;
  margin-right: 20px;
}
.header-main {
  flex: 1;
}
.search-bar {
  display: flex;
  align-items: center;
  gap: 10px;
}
.search-bar .el-input {
  width: 500px;
}
.kw-tag {
  margin-right: 5px;
}
.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>

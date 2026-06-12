<script setup lang="ts">
import { Search, View, Download, DocumentCopy } from '@element-plus/icons-vue'
import type { Paper } from '@/types/paper'

defineProps<{
  loading: boolean
  studentNameQuery: string
  studentKeywordQuery: string
  pagedStudentData: Paper[]
  studentCurrentPage: number
  studentTotal: number
}>()

const emit = defineEmits<{
  'update:studentNameQuery': [value: string]
  'update:studentKeywordQuery': [value: string]
  search: []
  'update:studentCurrentPage': [value: number]
  showCitation: [row: Paper]
  copyCitation: [citation: string]
  download: [row: Paper]
}>()
</script>

<template>
  <el-card shadow="never" class="table-card" style="margin-top: 20px">
    <div class="custom-header">
      <div class="title-box mentor-title">
        <div class="main-title">学生文献</div>
      </div>
      <div class="header-main">
        <div class="search-bar">
          <el-input
            :model-value="studentNameQuery"
            placeholder="按学生姓名筛选"
            clearable
            @clear="emit('search')"
            @keyup.enter="emit('search')"
            @update:model-value="(val: string) => emit('update:studentNameQuery', val)"
            style="width: 220px"
          />
          <el-input
            :model-value="studentKeywordQuery"
            placeholder="按文献关键词筛选"
            clearable
            @clear="emit('search')"
            @keyup.enter="emit('search')"
            @update:model-value="(val: string) => emit('update:studentKeywordQuery', val)"
            style="width: 220px"
          />
          <el-button type="primary" :icon="Search" @click="emit('search')">搜索</el-button>
        </div>

        <el-table
          :data="pagedStudentData"
          v-loading="loading"
          border
          stripe
          style="margin-top: 15px"
        >
          <el-table-column label="学生姓名" width="100">
            <template #default="scope">
              <b>{{ scope.row.owner?.userName || '未知' }}</b>
            </template>
          </el-table-column>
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
          <el-table-column label="操作" width="100" align="center">
            <template #default="scope">
              <el-button
                size="small"
                :icon="View"
                circle
                @click="emit('showCitation', scope.row)"
              />
              <el-button
                size="small"
                type="primary"
                :icon="Download"
                circle
                @click="emit('download', scope.row)"
              />
              <el-button
                size="small"
                :icon="DocumentCopy"
                circle
                @click="emit('copyCitation', scope.row.paperCitation)"
              />
            </template>
          </el-table-column>
        </el-table>

        <div class="pagination-container">
          <el-pagination
            :model-value="studentCurrentPage"
            :page-size="10"
            layout="total, prev, pager, next"
            :total="studentTotal"
            background
            @update:current-page="(val: number) => emit('update:studentCurrentPage', val)"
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
.kw-tag {
  margin-right: 5px;
}
.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>

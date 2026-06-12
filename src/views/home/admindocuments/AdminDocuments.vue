<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { View, Search, Download } from '@element-plus/icons-vue'
import { getAllPapersAdmin, downloadPaperApi } from '@/api/paper'
import type { Paper } from '@/types/paper'
import { handleApiError } from '@/utils/errorHandler'
import { MESSAGES } from '@/constants/messages'

import 'element-plus/es/components/message-box/style/css'
import 'element-plus/es/components/message/style/css'

const loading = ref(false)
const tableData = ref<Paper[]>([])

// ========== 三个独立搜索字段 ==========
const searchPaperName = ref('') // 文献名关键词
const searchUploaderName = ref('') // 上传者姓名
const searchUploaderId = ref('') // 上传者ID

// ========== 前端三字段 AND 交集过滤 ==========
const filteredTableData = computed(() => {
  return tableData.value.filter((item: Paper) => {
    // 条件1：文献名包含关键词（留空 = 不限制）
    const matchPaper =
      !searchPaperName.value ||
      item.paperName?.toLowerCase().includes(searchPaperName.value.toLowerCase())

    // 条件2：上传者姓名匹配（留空 = 不限制）
    const matchName =
      !searchUploaderName.value ||
      item.owner?.userName?.toLowerCase().includes(searchUploaderName.value.toLowerCase())

    // 条件3：上传者ID匹配（留空 = 不限制）
    const matchId =
      !searchUploaderId.value ||
      item.owner?.userId?.toLowerCase().includes(searchUploaderId.value.toLowerCase())

    // 三个条件取 AND 交集
    return matchPaper && matchName && matchId
  })
})

// ========== 加载全库文献 ==========
const loadAllData = async () => {
  loading.value = true
  try {
    const res = await getAllPapersAdmin()
    tableData.value = res.data ?? []
  } catch (error) {
    ElMessage.error(handleApiError(error, MESSAGES.ADMIN_PAPER_LOAD_FAILED))
  } finally {
    loading.value = false
  }
}

// ========== 查看引文 ==========
const showCitation = (row: Paper) => {
  ElMessageBox.alert(row.paperCitation || '暂无引文数据', MESSAGES.CITATION_DIALOG_TITLE, {
    confirmButtonText: MESSAGES.CITATION_DIALOG_CLOSE,
    customClass: 'citation-box',
  })
}

// ========== 下载文献（传入文献所有者的 userId） ==========
const handleDownload = async (row: Paper) => {
  try {
    const ownerUserId = row.owner?.userId
    if (!ownerUserId) {
      ElMessage.error(MESSAGES.PAPER_OWNER_NOT_FOUND)
      return
    }

    const response = await downloadPaperApi(row.id, ownerUserId)

    const blob = new Blob([response])
    const link = document.createElement('a')
    link.href = window.URL.createObjectURL(blob)
    link.download = row.paperName || 'download.pdf'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(link.href)

    ElMessage.success(MESSAGES.PAPER_DOWNLOAD_START)
  } catch (error) {
    ElMessage.error(handleApiError(error, MESSAGES.PAPER_DOWNLOAD_FAILED))
  }
}

onMounted(() => {
  loadAllData()
})
</script>

<template>
  <div class="admin-docs-container">
    <el-card>
      <template #header>
        <div class="header-container">
          <span style="font-weight: bold">全库文献管理 (管理员)</span>
          <!-- 三个独立搜索框：AND 交集过滤 -->
          <div class="search-bar">
            <el-input
              v-model="searchPaperName"
              placeholder="文献名关键词..."
              :prefix-icon="Search"
              clearable
              style="width: 200px; margin-right: 10px"
            />
            <el-input
              v-model="searchUploaderName"
              placeholder="上传者姓名..."
              :prefix-icon="Search"
              clearable
              style="width: 160px; margin-right: 10px"
            />
            <el-input
              v-model="searchUploaderId"
              placeholder="上传者ID..."
              :prefix-icon="Search"
              clearable
              style="width: 160px"
            />
          </div>
        </div>
      </template>

      <el-table :data="filteredTableData" v-loading="loading" border stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="paperName" label="文献名称" min-width="200" />

        <!-- 拆分为两列：上传者姓名 + 上传者ID -->
        <el-table-column label="上传者" width="120">
          <template #default="scope">
            {{ scope.row.owner?.userName || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="上传者ID" width="140">
          <template #default="scope">
            <el-tag type="info" size="small">{{ scope.row.owner?.userId || '-' }}</el-tag>
          </template>
        </el-table-column>

        <!-- 操作列：查看引文 + 下载 -->
        <el-table-column label="操作" width="200" align="center">
          <template #default="scope">
            <el-button size="small" :icon="View" @click="showCitation(scope.row)">查看</el-button>
            <el-button
              size="small"
              type="primary"
              :icon="Download"
              @click="handleDownload(scope.row)"
            >
              下载
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<style scoped>
.header-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}
.search-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.admin-docs-container {
  padding: 20px;
}
</style>

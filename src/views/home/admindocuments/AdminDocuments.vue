<script setup lang="ts">
import { ref, onMounted, computed } from 'vue' // 1. 引入 computed
import { ElMessage, ElMessageBox } from 'element-plus'
import { View, Search } from '@element-plus/icons-vue' // 引入搜索图标
import { getAllPapersAdmin } from '@/api/paper'

import 'element-plus/es/components/message-box/style/css'
import 'element-plus/es/components/message/style/css'

const loading = ref(false)
const tableData = ref([])

// 2. 定义搜索关键词状态
const searchQuery = ref('')
const searchOwner = ref('')

// 3. 核心逻辑：计算过滤后的数据
const filteredTableData = computed(() => {
  return tableData.value.filter((item: any) => {
    // 匹配文献名称（关键词）
    const matchName = item.paperName?.toLowerCase().includes(searchQuery.value.toLowerCase())

    // 匹配上传者名称或ID
    const ownerInfo = `${item.owner?.username || ''} ${item.owner?.userId || ''}`
    const matchOwner = ownerInfo.toLowerCase().includes(searchOwner.value.toLowerCase())

    return matchName && matchOwner
  })
})

const loadAllData = async () => {
  loading.value = true
  try {
    const res = await getAllPapersAdmin()
    tableData.value = res.data
  } catch (error) {
    ElMessage.error('获取全局文献失败，请检查管理员权限')
  } finally {
    loading.value = false
  }
}

const showCitation = (row: any) => {
  ElMessageBox.alert(row.paperCitation || '暂无引文数据', '文献引文 (GB/T 7714)', {
    confirmButtonText: '关闭',
    customClass: 'citation-box',
  })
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
          <div class="search-bar">
            <el-input
              v-model="searchQuery"
              placeholder="搜索文献名称..."
              :prefix-icon="Search"
              clearable
              style="width: 220px; margin-right: 12px"
            />
            <el-input
              v-model="searchOwner"
              placeholder="搜索上传者..."
              :prefix-icon="Search"
              clearable
              style="width: 180px"
            />
          </div>
        </div>
      </template>

      <el-table :data="filteredTableData" v-loading="loading" border stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="paperName" label="文献名称" min-width="200" />

        <el-table-column label="上传者" width="150">
          <template #default="scope">
            <el-tag type="info">{{ scope.row.owner?.username || scope.row.owner?.userId }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" align="center">
          <template #default="scope">
            <el-button size="small" :icon="View" @click="showCitation(scope.row)">查看</el-button>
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
}
.search-bar {
  display: flex;
}
.admin-docs-container {
  padding: 20px;
}
</style>

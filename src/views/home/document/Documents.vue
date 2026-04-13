<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Delete, Plus, DocumentCopy, View } from '@element-plus/icons-vue'
import { searchPapers, deletePaper, uploadPaperApi } from '@/api/paper'
import type { UploadUserFile } from 'element-plus'

import 'element-plus/es/components/message-box/style/css'
import 'element-plus/es/components/message/style/css'

// 1. 数据定义
const loading = ref(false)
const searchQuery = ref('')
const tableData = ref([])

// 2. 获取数据
const loadData = async () => {
  loading.value = true
  try {
    const res = await searchPapers(searchQuery.value)
    tableData.value = res.data
  } catch (error) {
    ElMessage.error('获取文献列表失败')
  } finally {
    loading.value = false
  }
}

// 3. 复制引文功能
const copyCitation = async (citation: string) => {
  if (!citation) {
    return ElMessage.warning('该文献暂无引文信息')
  }
  try {
    await navigator.clipboard.writeText(citation)
    ElMessage.success('引文已复制到剪贴板')
  } catch (err) {
    ElMessage.error('复制失败，请手动选择复制')
  }
}

// 4. 查看引文详情
const showCitation = (row: any) => {
  ElMessageBox.alert(row.paperCitation || '暂无引文数据', '文献引文 (GB/T 7714)', {
    confirmButtonText: '关闭',
    customClass: 'citation-box',
  })
}

// 5. 删除处理
const handleDelete = (row: any) => {
  ElMessageBox.confirm(`确定要删除文献《${row.paperName}》吗？`, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    try {
      await deletePaper(row.id)
      ElMessage.success('删除成功')
      loadData()
    } catch (error) {
      ElMessage.error('删除失败')
    }
  })
}

// 上传相关逻辑
const uploadVisible = ref(false)
const fileList = ref<UploadUserFile[]>([])
const uploading = ref(false)

const showUploadDialog = () => {
  uploadVisible.value = true
  fileList.value = []
}

const submitUpload = async () => {
  const firstFile = fileList.value[0]
  if (!firstFile || !firstFile.raw) {
    return ElMessage.warning('请先选择文件')
  }

  // --- 类型校验逻辑 ---
  const isPDF = firstFile.raw.type === 'application/pdf'
  const isLt20M = firstFile.raw.size / 1024 / 1024 < 20 // 限制大小，20MB

  if (!isPDF) {
    ElMessage.error('上传文件只能是 PDF 格式!')
    return false
  }
  if (!isLt20M) {
    ElMessage.error('上传文件大小不能超过 20MB!')
    return false
  }
  // -----------------------

  const formData = new FormData()
  formData.append('file', firstFile.raw)
  uploading.value = true

  try {
    await uploadPaperApi(formData)
    ElMessage.success('上传成功')
    uploadVisible.value = false
    loadData()
  } catch (error) {
    ElMessage.error('上传失败')
  } finally {
    uploading.value = false
  }
}

onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="documents-container">
    <el-card shadow="never" class="table-card">
      <template #header>
        <div class="header-controls">
          <el-input
            v-model="searchQuery"
            placeholder="搜索文献标题或关键词..."
            class="search-input"
            clearable
            @clear="loadData"
            @keyup.enter="loadData"
          >
            <template #append>
              <el-button :icon="Search" @click="loadData" />
            </template>
          </el-input>
          <el-button type="primary" :icon="Plus" @click="showUploadDialog"> 上传新文献 </el-button>
        </div>
      </template>

      <el-table :data="tableData" v-loading="loading" style="width: 100%" border stripe>
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="paperName" label="文献名称" min-width="250" show-overflow-tooltip />
        <el-table-column label="关键词" min-width="200">
          <template #default="scope">
            <el-tag v-for="kw in scope.row.keyWords" :key="kw" size="small" class="kw-tag">
              {{ kw }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="引文" width="120" align="center">
          <template #default="scope">
            <el-button-group>
              <el-tooltip content="查看引文" placement="top">
                <el-button size="small" :icon="View" @click="showCitation(scope.row)" />
              </el-tooltip>
              <el-tooltip content="复制引文" placement="top">
                <el-button
                  size="small"
                  :icon="DocumentCopy"
                  @click="copyCitation(scope.row.paperCitation)"
                />
              </el-tooltip>
            </el-button-group>
          </template>
        </el-table-column>

        <el-table-column label="操作" width="100" fixed="right" align="center">
          <template #default="scope">
            <el-button size="small" type="danger" :icon="Delete" @click="handleDelete(scope.row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="uploadVisible" title="上传文献" width="400px" destroy-on-close>
      <el-upload
        class="upload-demo"
        drag
        action="#"
        :auto-upload="false"
        :limit="1"
        accept=".pdf"
        v-model:file-list="fileList"
      >
        <el-icon class="el-icon--upload"><Plus /></el-icon>
        <div class="el-upload__text">将文件拖到此处，或 <em>点击上传</em></div>
      </el-upload>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="uploadVisible = false">取消</el-button>
          <el-button type="primary" :loading="uploading" @click="submitUpload">确认上传</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.documents-container {
  padding: 10px;
}
.header-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.search-input {
  width: 400px;
}
.kw-tag {
  margin-right: 5px;
}
.table-card {
  border-radius: 8px;
}
:deep(.citation-box) {
  max-width: 90%;
}
</style>

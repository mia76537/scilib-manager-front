<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Delete, Plus, DocumentCopy, View, Download } from '@element-plus/icons-vue'
import {
  searchPapers,
  deletePaper,
  uploadPaperApi,
  downloadPaperApi,
  getMentorStudentsPapers,
  searchMentorStudentsPapersByKeyword,
  searchMentorStudentsPapersByStudent,
  updatePaperMetadata,
} from '@/api/paper'
import type { UploadUserFile } from 'element-plus'

import 'element-plus/es/components/message-box/style/css'
import 'element-plus/es/components/message/style/css'

// --- 用户角色判定 ---
const getUserRole = () => {
  const userInfoStr = sessionStorage.getItem('user_info')
  if (userInfoStr) {
    try {
      const userInfo = JSON.parse(userInfoStr)
      return userInfo.role || 'STUDENT'
    } catch (e) {
      console.error('解析用户信息失败', e)
      return 'STUDENT'
    }
  }
  return 'STUDENT'
}
const getUserId = () => {
  const userInfoStr = sessionStorage.getItem('user_info')
  if (userInfoStr) {
    return JSON.parse(userInfoStr).userId
  }
  return ''
}

const userRole = ref(getUserRole())
const isMentor = computed(() => userRole.value === 'MENTOR')

// --- 分页通用配置 ---
const pageSize = ref(10)

// --- 表格1：个人文献 ---
const loading = ref(false)
const searchQuery = ref('')
const tableData = ref([])
const currentPage = ref(1)

// 计算当前页显示的个人数据
const pagedTableData = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return tableData.value.slice(start, end)
})

// --- 表格2：学生文献 (仅导师可见) ---
const studentLoading = ref(false)
const studentNameQuery = ref('')
const studentKeywordQuery = ref('')
const studentTableData = ref([])
const studentCurrentPage = ref(1)

// 计算当前页显示的学生数据
const pagedStudentData = computed(() => {
  const start = (studentCurrentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return studentTableData.value.slice(start, end)
})

// 加载个人数据
const loadData = async () => {
  loading.value = true
  try {
    const res = await searchPapers(searchQuery.value)
    tableData.value = res.data
    currentPage.value = 1 // 搜索后重置到第一页
  } catch (error) {
    ElMessage.error('获取个人文献失败')
  } finally {
    loading.value = false
  }
}

// 加载名下学生数据
const loadStudentData = async () => {
  if (!isMentor.value) return
  studentLoading.value = true
  try {
    const hasName = !!studentNameQuery.value.trim()
    const hasKeyword = !!studentKeywordQuery.value.trim()
    let res

    if (!hasName && !hasKeyword) {
      // 情况1：都为空 → 获取全部学生文献
      res = await getMentorStudentsPapers()
    } else if (hasName && !hasKeyword) {
      // 情况2：仅学生名 → 后端按学生名搜索
      res = await searchMentorStudentsPapersByStudent(studentNameQuery.value.trim())
    } else if (!hasName && hasKeyword) {
      // 情况3：仅关键词 → 后端按关键词搜索
      res = await searchMentorStudentsPapersByKeyword(studentKeywordQuery.value.trim())
    } else {
      // 情况4：两者都有 → 后端按学生名搜，前端再按关键词过滤（AND 交集）
      res = await searchMentorStudentsPapersByStudent(studentNameQuery.value.trim())
      const kw = studentKeywordQuery.value.trim().toLowerCase()
      res.data = res.data.filter((paper: any) => {
        // 匹配 paperName
        if (paper.paperName && paper.paperName.toLowerCase().includes(kw)) return true
        // 匹配 keyWords 数组
        if (paper.keyWords && Array.isArray(paper.keyWords)) {
          return paper.keyWords.some((w: string) => w.toLowerCase().includes(kw))
        }
        return false
      })
    }

    studentTableData.value = res.data
    studentCurrentPage.value = 1 // 重置到第一页
  } catch (error) {
    console.error(error)
    ElMessage.error('获取学生文献失败')
  } finally {
    studentLoading.value = false
  }
}

// 复制引文
const copyCitation = (citation: string) => {
  if (!citation) return ElMessage.warning('暂无引文信息')
  const input = document.createElement('textarea')
  input.value = citation
  document.body.appendChild(input)
  input.select()
  try {
    if (document.execCommand('copy')) {
      ElMessage.success('引文已复制')
    }
  } catch (err) {
    ElMessage.error('复制失败')
  } finally {
    document.body.removeChild(input)
  }
}

// 查看详情
const showCitation = (row: any) => {
  ElMessageBox.alert(row.paperCitation || '暂无引文数据', '文献引文', {
    confirmButtonText: '关闭',
  })
}

// 删除
const handleDelete = (row: any) => {
  ElMessageBox.confirm(`确定要删除文献《${row.paperName}》吗？`, '警告', {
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

// 上传逻辑
const uploadVisible = ref(false)
const fileList = ref<UploadUserFile[]>([])
const uploading = ref(false)

const submitUpload = async () => {
  if (!fileList.value[0]?.raw) return ElMessage.warning('请选择文件')
  const formData = new FormData()
  formData.append('file', fileList.value[0].raw)
  uploading.value = true
  try {
    await uploadPaperApi(formData)
    ElMessage.success('上传成功')
    uploadVisible.value = false
    fileList.value = []
    loadData()
  } catch (error) {
    ElMessage.error('上传失败')
  } finally {
    uploading.value = false
  }
}
//下载逻辑
const handleDownload = async (row: any) => {
  try {
    const userId = getUserId()
    // 1. 请求后端获取二进制流
    const response = await downloadPaperApi(row.id, userId)

    // 2. 创建 Blob 对象
    const blob = new Blob([response as any])

    // 3. 创建临时下载链接
    const link = document.createElement('a')
    link.href = window.URL.createObjectURL(blob)

    // 4. 设置下载的文件名（优先使用后端存的原始 paperName）
    link.download = row.paperName || 'download.pdf'

    // 5. 触发下载并释放内存
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(link.href)

    ElMessage.success('开始下载...')
  } catch (error) {
    console.error('下载失败', error)
    ElMessage.error('文件下载失败')
  }
}

// 编辑对话框控制
const editVisible = ref(false)
const editLoading = ref(false)
const editForm = ref({
  id: 0,
  paperName: '',
  paperTitle: '',
  paperAuthors: '',
  keyWords: [] as string[],
  keyWordsRaw: '', // 用于输入框临时存放以逗号分隔的字符串
})

// 打开编辑弹窗
const handleEdit = (row: any) => {
  editForm.value = {
    ...row,
    // 将数组转为字符串方便用户在输入框修改，后续提交再转回数组
    keyWordsRaw: row.keyWords ? row.keyWords.join(', ') : '',
  }
  editVisible.value = true
}

// 提交修改
const submitEdit = async () => {
  editLoading.value = true
  try {
    // 将字符串切回数组并去除空格
    const updatedData = {
      ...editForm.value,
      keyWords: editForm.value.keyWordsRaw
        .split(/[,，]/)
        .map((s) => s.trim())
        .filter((s) => s),
    }

    await updatePaperMetadata(editForm.value.id, updatedData)
    ElMessage.success('元数据更新成功')
    editVisible.value = false
    loadData() // 刷新列表
  } catch (error) {
    ElMessage.error('更新失败')
  } finally {
    editLoading.value = false
  }
}

onMounted(() => {
  loadData()
  if (isMentor.value) {
    loadStudentData()
  }
})
</script>

<template>
  <div class="documents-container">
    <el-card shadow="never" class="table-card">
      <div class="custom-header">
        <div class="title-box">
          <div class="main-title">我的文献</div>
        </div>
        <div class="header-main">
          <div class="search-bar">
            <el-input
              v-model="searchQuery"
              placeholder="搜索我的文献..."
              clearable
              @clear="loadData"
              @keyup.enter="loadData"
            >
              <template #append>
                <el-button :icon="Search" @click="loadData" />
              </template>
            </el-input>
            <el-button type="primary" :icon="Plus" @click="uploadVisible = true" class="upload-btn">
              上传文献
            </el-button>
          </div>

          <el-table
            :data="pagedTableData"
            v-loading="loading"
            border
            stripe
            style="margin-top: 15px"
          >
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
                <el-button size="small" :icon="View" circle @click="showCitation(scope.row)" />
                <el-button
                  size="small"
                  :icon="DocumentCopy"
                  circle
                  @click="copyCitation(scope.row.paperCitation)"
                />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="180" align="center">
              <template #default="scope">
                <el-button size="small" type="primary" link @click="handleDownload(scope.row)"
                  >下载</el-button
                >
                <el-button size="small" type="primary" link @click="handleEdit(scope.row)"
                  >编辑</el-button
                >
                <el-button size="small" type="danger" link @click="handleDelete(scope.row)"
                  >删除</el-button
                >
              </template>
            </el-table-column>
          </el-table>

          <div class="pagination-container">
            <el-pagination
              v-model:current-page="currentPage"
              :page-size="pageSize"
              layout="total, prev, pager, next"
              :total="tableData.length"
              background
            />
          </div>
        </div>
      </div>
    </el-card>

    <el-card v-if="isMentor" shadow="never" class="table-card" style="margin-top: 20px">
      <div class="custom-header">
        <div class="title-box mentor-title">
          <div class="main-title">学生文献</div>
        </div>
        <div class="header-main">
          <div class="search-bar">
            <el-input
              v-model="studentNameQuery"
              placeholder="按学生姓名筛选"
              clearable
              @clear="loadStudentData"
              @keyup.enter="loadStudentData"
              style="width: 220px"
            />
            <el-input
              v-model="studentKeywordQuery"
              placeholder="按文献关键词筛选"
              clearable
              @clear="loadStudentData"
              @keyup.enter="loadStudentData"
              style="width: 220px"
            />
            <el-button type="primary" :icon="Search" @click="loadStudentData">搜索</el-button>
          </div>

          <el-table
            :data="pagedStudentData"
            v-loading="studentLoading"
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
                <el-button size="small" :icon="View" circle @click="showCitation(scope.row)" />
                <el-button
                  size="small"
                  type="primary"
                  :icon="Download"
                  circle
                  @click="handleDownload(scope.row)"
                />
                <el-button
                  size="small"
                  :icon="DocumentCopy"
                  circle
                  @click="copyCitation(scope.row.paperCitation)"
                />
              </template>
            </el-table-column>
          </el-table>

          <div class="pagination-container">
            <el-pagination
              v-model:current-page="studentCurrentPage"
              :page-size="pageSize"
              layout="total, prev, pager, next"
              :total="studentTableData.length"
              background
            />
          </div>
        </div>
      </div>
    </el-card>

    <el-dialog v-model="uploadVisible" title="上传文献" width="400px">
      <el-upload
        drag
        action="#"
        :auto-upload="false"
        :limit="1"
        v-model:file-list="fileList"
        accept=".pdf"
      >
        <el-icon class="el-icon--upload"><Plus /></el-icon>
        <div class="el-upload__text">拖拽 PDF 到此处或<em>点击上传</em></div>
      </el-upload>
      <template #footer>
        <el-button @click="uploadVisible = false">取消</el-button>
        <el-button type="primary" :loading="uploading" @click="submitUpload">确认上传</el-button>
      </template>
    </el-dialog>
  </div>
  <el-dialog v-model="editVisible" title="修改文献元数据" width="500px">
    <el-form :model="editForm" label-width="80px">
      <el-form-item label="文件名">
        <el-input v-model="editForm.paperName" />
      </el-form-item>
      <el-form-item label="论文标题">
        <el-input v-model="editForm.paperTitle" placeholder="AI 提取的标题" />
      </el-form-item>
      <el-form-item label="作者">
        <el-input v-model="editForm.paperAuthors" />
      </el-form-item>
      <el-form-item label="关键词">
        <el-input
          v-model="editForm.keyWordsRaw"
          placeholder="多个关键词请用逗号分隔"
          type="textarea"
        />
        <div style="font-size: 12px; color: #909399; margin-top: 5px">
          修改关键词将触发 AI 重新分析您的科研兴趣， 关键词以英文半角逗号隔开
        </div>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="editVisible = false">取消</el-button>
      <el-button type="primary" :loading="editLoading" @click="submitEdit">保存修改</el-button>
    </template>
  </el-dialog>
</template>

<style scoped>
.documents-container {
  padding: 20px;
}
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

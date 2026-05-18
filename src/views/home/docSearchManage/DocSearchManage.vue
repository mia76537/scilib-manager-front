<script setup lang="ts">
import { ref, onMounted, reactive, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Delete, View, Check, Promotion, Edit, Download } from '@element-plus/icons-vue'
import CitationReport from '@/utils/CitationReport.vue' // 确保路径正确
import 'element-plus/dist/index.css'
import {
  getRequests,
  updateRequestStatus,
  deleteRequest,
  getRequestDetail,
  submitCitationResults,
} from '@/api/citationRequest'

// 获取用户信息
const storedUser = sessionStorage.getItem('user_info')
const user = storedUser ? JSON.parse(storedUser) : { userName: '访客', role: 'GUEST' }

// 权限判断逻辑：只有 ADMIN 角色才返回 true
const isAdmin = computed(() => user.role === 'ADMIN')

// --- 基础状态 ---
const loading = ref(false)
const query = reactive({
  status: '',
  serialNumber: '',
  requesterId: '',
})
const tableData = ref([])

// --- 详情与录入对话框状态 ---
const drawerVisible = ref(false)
/**
 * detailData 的数据结构（来自 getRequestDetail 返回）：
 * 对齐后端 CitationRequestDetailDTO，核心字段：
 *   serialNumber: string          — 流水号
 *   status: 'PENDING'|'PROCESSING'|'COMPLETED'
 *   createTime / updateTime: string
 *   requesterId: string
 *   citationCriteria: Record<string, boolean>  — 勾选的检索指标
 *   citationItems: Array<{
 *     id: number                  — CitationItem 主键（后端 Long）
 *     title, authors, sourcePublications, publicationYear, doi, accessionNumber, remark: string
 *     results: Array<{
 *       criteriaKey: string       — 指标键，如 "wosCits"
 *       value: number             — 检索值（后端 Integer）
 *       specificAccessionNumber: string
 *     }>
 *   }>
 */
const detailData = ref<any>(null)

// 用于引用 PDF 组件实例 (核心打通点)
const pdfReportRef = ref<any>(null)

const detailLoading = ref(false)
const resultDialogVisible = ref(false)
const submitLoading = ref(false)

/**
 * 录入数据存储结构（用于批量编辑对话框的 v-model 双向绑定）：
 *   editForm[itemId][criteriaKey] = {
 *     value: number,                     // 检索数值，对齐后端 CitationResult.value（Integer）
 *     specificAccessionNumber: string    // 入藏号，对齐后端 CitationResult.specificAccessionNumber
 *   }
 *
 * 注意：itemId 在 JS 对象中作为键时是 string，提交时通过 Number(itemId) 转回 number
 * 对应后端 CitationItem.id（Long） 和 CitationResultSubmitDTO.ItemResultEntry.itemId（Long）
 */
const editForm = reactive<Record<string, any>>({})

// 指标 Key 到 中文 Label 的映射
const CRITERIA_MAP: Record<string, string> = {
  ssciIdx: 'SSCI收录',
  scieIdx: 'SCIE收录',
  ahciIdx: 'AHCI收录',
  cpcisIdx: 'CPCI-S收录',
  cpciSshIdx: 'CPCI-SSH收录',
  eiCompendexIdx: 'EI Compendex收录',
  cnkiIdx: 'CNKI收录',
  wosCits: 'WOS引用',
  ssciCits: 'SSCI引用',
  scieCits: 'SCIE引用',
  cnkiCits: 'CNKI引用',
  wosRefs: 'WOS引文',
  ssciRefs: 'SSCI引文',
  scieRefs: 'SCIE引文',
  cnkiRefs: 'CNKI引文',
  woscNsc: 'WOS他引',
  ssciNsc: 'SSCI他引',
  scieNsc: 'SCIE他引',
  cnkiNsc: 'CNKI他引',
  esiHotTopics: 'ESI热点论文',
  esiHighlyCited: 'ESI高被引',
  casJournalRanking: '中科院分区',
  jreJournalRanking: 'JCR分区',
  jreImpactFactor: 'JCR影响因子',
  cscdJournalSource: 'CSCD核心库',
  cssciJournalSource: 'CSSCI来源期刊',
  cssciExtendedSource: 'CSSCI扩展版',
  pekingUniversityCoreJournals: '北大核心',
}

// 状态映射
const STATUS_MAP: Record<string, { label: string; type: string }> = {
  PENDING: { label: '待处理', type: 'info' },
  PROCESSING: { label: '处理中', type: 'warning' },
  COMPLETED: { label: '已完成', type: 'success' },
}

// --- 计算属性：提取当前申请单勾选的指标 ---
const activeCriteriaColumns = computed(() => {
  if (!detailData.value?.citationCriteria) return []
  return Object.entries(detailData.value.citationCriteria)
    .filter(([key, val]) => val === true && CRITERIA_MAP[key])
    .map(([key]) => ({ key, label: CRITERIA_MAP[key] }))
})

// --- 逻辑方法 ---

const loadData = async () => {
  loading.value = true
  try {
    const res = await getRequests(query)
    // 防御性检查：确保 tableData 始终是数组，防止 Element Plus 内部遍历报错
    tableData.value = Array.isArray(res.data) ? res.data : []
  } catch (error) {
    ElMessage.error('获取申请列表失败')
    tableData.value = []
  } finally {
    loading.value = false
  }
}

const handleViewDetail = async (serialNumber: string) => {
  detailLoading.value = true
  drawerVisible.value = true
  try {
    const res = await getRequestDetail(serialNumber)
    detailData.value = res.data
  } catch (error) {
    ElMessage.error('获取详情失败')
  } finally {
    detailLoading.value = false
  }
}

/**
 * 打开录入对话框并初始化 editForm 数据：
 * - 遍历每个 citationItem，以 item.id 为键建立 editForm[item.id]
 * - 对每个勾选的 criteriaKey，回填已有的 results 值（value + specificAccessionNumber）
 * - 若该指标尚无结果，默认 value=0、入藏号=空字符串
 */
const openResultEditor = () => {
  if (!detailData.value) return
  // 清理上一次编辑的残留数据，防止 item 被删除后 editForm 中仍有旧键
  Object.keys(editForm).forEach((key) => delete editForm[key])
  detailData.value.citationItems.forEach((item: any) => {
    editForm[item.id] = {}
    activeCriteriaColumns.value.forEach((col) => {
      const existing = item.results?.find((r: any) => r.criteriaKey === col.key)
      editForm[item.id][col.key] = {
        value: existing?.value || 0,
        specificAccessionNumber: existing?.specificAccessionNumber || '',
      }
    })
  })
  resultDialogVisible.value = true
}

/**
 * 提交录入结果：
 * - 将 editForm 扁平化为 resultsPayload 数组
 * - 每个元素：{ itemId: number, criteriaKey: string, value: number, specificAccessionNumber: string }
 * - itemId 通过 Number() 转回数字，对接后端 CitationResultSubmitDTO.ItemResultEntry.itemId（Long）
 */
const handleSubmitResults = async () => {
  submitLoading.value = true
  const resultsPayload: any[] = []
  Object.keys(editForm).forEach((itemId) => {
    Object.keys(editForm[itemId]).forEach((criteriaKey) => {
      const data = editForm[itemId][criteriaKey]
      resultsPayload.push({
        itemId: Number(itemId),
        criteriaKey,
        value: data.value,
        specificAccessionNumber: data.specificAccessionNumber,
      })
    })
  })
  try {
    await submitCitationResults(detailData.value.serialNumber, {
      serialNumber: detailData.value.serialNumber,
      results: resultsPayload,
    })
    ElMessage.success('结果保存成功')
    resultDialogVisible.value = false
    handleViewDetail(detailData.value.serialNumber)
  } catch (error) {
    ElMessage.error('保存失败')
  } finally {
    submitLoading.value = false
  }
}

// 核心打通方法：触发 PDF 下载
const handleDownloadPDF = () => {
  if (pdfReportRef.value) {
    pdfReportRef.value.generatePdf()
  } else {
    ElMessage.warning('报告组件初始化中，请稍后')
  }
}

const handleUpdateStatus = async (serialNumber: string, status: string) => {
  try {
    await updateRequestStatus(serialNumber, status)
    ElMessage.success('状态更新成功')
    loadData()
    if (drawerVisible.value) handleViewDetail(serialNumber)
  } catch (error) {
    ElMessage.error('更新失败')
  }
}

const handleDelete = (serialNumber: string) => {
  ElMessageBox.confirm('确定要删除该申请吗？此操作不可撤销', '提示', {
    type: 'warning',
  }).then(async () => {
    await deleteRequest(serialNumber)
    ElMessage.success('删除成功')
    loadData()
    drawerVisible.value = false
  })
}

onMounted(loadData)
</script>

<template>
  <div class="admin-container">
    <el-card class="filter-card">
      <el-form :inline="true" :model="query">
        <el-form-item label="流水号">
          <el-input v-model="query.serialNumber" placeholder="输入流水号" clearable />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="query.status" placeholder="全部状态" clearable style="width: 120px">
            <el-option
              v-for="(val, key) in STATUS_MAP"
              :key="key"
              :label="val.label"
              :value="key"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="loadData">查询</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-table :data="tableData" v-loading="loading" class="mt-4" border stripe>
      <el-table-column prop="serialNumber" label="流水号" width="180" />
      <el-table-column prop="requesterId" label="申请人ID" width="120" />
      <el-table-column label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="STATUS_MAP[row.status]?.type">{{ STATUS_MAP[row.status]?.label }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="申请时间" width="180" />
      <el-table-column label="操作">
        <template #default="{ row }">
          <el-button size="small" :icon="View" @click="handleViewDetail(row.serialNumber)"
            >详情</el-button
          >
          <el-dropdown v-if="isAdmin" class="ml-2" trigger="click">
            <el-button size="small" type="warning" :icon="Promotion">推进</el-button>
            <template #dropdown>
              <el-dropdown-item @click="handleUpdateStatus(row.serialNumber, 'PENDING')"
                >设为待处理</el-dropdown-item
              >
              <el-dropdown-menu>
                <el-dropdown-item @click="handleUpdateStatus(row.serialNumber, 'PROCESSING')"
                  >设为处理中</el-dropdown-item
                >
                <el-dropdown-item @click="handleUpdateStatus(row.serialNumber, 'COMPLETED')"
                  >设为已完成</el-dropdown-item
                >
              </el-dropdown-menu>
            </template>
          </el-dropdown>
          <el-button
            size="small"
            type="danger"
            :icon="Delete"
            class="ml-2"
            @click="handleDelete(row.serialNumber)"
            >删除</el-button
          >
        </template>
      </el-table-column>
    </el-table>

    <el-drawer v-model="drawerVisible" title="申请详情" size="60%" destroy-on-close>
      <div v-if="detailData" v-loading="detailLoading" class="detail-content">
        <div class="detail-header">
          <el-alert
            :title="`流水号：${detailData.serialNumber}`"
            type="info"
            :closable="false"
            show-icon
          />

          <div class="header-btns">
            <el-button
              v-if="detailData.status === 'COMPLETED' || detailData.citationItems?.length"
              type="success"
              :icon="Download"
              @click="handleDownloadPDF"
            >
              导出报告 (PDF)
            </el-button>

            <el-button
              v-if="isAdmin"
              type="primary"
              :icon="Edit"
              @click="openResultEditor"
              class="ml-2"
            >
              录入检索结果
            </el-button>
          </div>
        </div>

        <el-divider content-position="left">检索指标要求</el-divider>
        <div class="criteria-tags">
          <el-tag
            v-for="col in activeCriteriaColumns"
            :key="col.key"
            effect="plain"
            class="mr-2 mb-2"
          >
            {{ col.label }}
          </el-tag>
        </div>

        <el-divider content-position="left">论文清单</el-divider>
        <div
          v-for="(item, index) in detailData.citationItems"
          :key="item.id"
          class="paper-item-wrapper"
        >
          <div class="paper-index">#{{ index + 1 }}</div>
          <el-descriptions :column="2" border size="small">
            <el-descriptions-item label="标题" :span="2" label-class-name="desc-label">
              <span class="text-bold">{{ item.title }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="作者">{{ item.authors }}</el-descriptions-item>
            <el-descriptions-item label="来源出版物">{{
              item.sourcePublications
            }}</el-descriptions-item>
            <el-descriptions-item label="出版年">{{ item.publicationYear }}</el-descriptions-item>
            <el-descriptions-item label="DOI">{{ item.doi || 'N/A' }}</el-descriptions-item>
            <el-descriptions-item label="已录结果" :span="2" v-if="item.results?.length">
              <el-tag
                v-for="res in item.results"
                :key="res.criteriaKey"
                size="small"
                type="success"
                class="mr-1"
              >
                {{ CRITERIA_MAP[res.criteriaKey] }}: {{ res.value }}
              </el-tag>
            </el-descriptions-item>
          </el-descriptions>
        </div>

        <div style="display: none">
          <CitationReport ref="pdfReportRef" v-if="detailData" :report-data="detailData" />
        </div>
      </div>
    </el-drawer>

    <el-dialog v-model="resultDialogVisible" title="批量录入检索数据" width="85%" top="5vh">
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
              <div class="edit-cell">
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
        <el-button @click="resultDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmitResults"
          >保存全部结果</el-button
        >
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.admin-container {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}
.mt-4 {
  margin-top: 20px;
}
.mt-1 {
  margin-top: 4px;
}
.mr-1 {
  margin-right: 4px;
}
.mr-2 {
  margin-right: 8px;
}
.mb-2 {
  margin-bottom: 8px;
}
.ml-2 {
  margin-left: 8px;
}
.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}
.header-btns {
  display: flex;
  align-items: center;
}
.paper-item-wrapper {
  position: relative;
  margin-bottom: 20px;
  padding: 15px;
  background: #fff;
  border: 1px solid #ebeef5;
  border-radius: 4px;
}
.paper-index {
  position: absolute;
  right: 10px;
  top: 10px;
  font-size: 20px;
  color: #f0f2f5;
  font-weight: bold;
  z-index: 0;
}
.text-bold {
  font-weight: bold;
  color: #303133;
}
.desc-label {
  width: 100px;
  background-color: #f9fafc;
}
.cell-paper-info .title {
  font-weight: bold;
  margin: 0;
  font-size: 13px;
  line-height: 1.4;
}
.cell-paper-info .author {
  margin: 4px 0 0;
  font-size: 12px;
  color: #909399;
}
.edit-cell {
  padding: 5px 0;
}
.empty-dialog-hint {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 200px;
}
</style>

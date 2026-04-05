<script setup lang="ts">
import { ref, onMounted, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Delete, View, Check, Promotion } from '@element-plus/icons-vue'
import 'element-plus/dist/index.css'
import {
  getRequests,
  updateRequestStatus,
  deleteRequest,
  getRequestDetail,
} from '@/api/citationRequest'

// 1. 状态与查询定义
const loading = ref(false)
const query = reactive({
  status: '',
  serialNumber: '',
  requesterId: '',
})
const tableData = ref([])

// 2. 详情抽屉控制
const drawerVisible = ref(false)
const detailData = ref<any>(null)
const detailLoading = ref(false)

// 加载列表 (对接 getRequests)
const loadData = async () => {
  loading.value = true
  try {
    const res = await getRequests(query)

    tableData.value = res.data
  } catch (error) {
    ElMessage.error('获取申请列表失败')
  } finally {
    loading.value = false
  }
}

// 查看详情 (对接 getRequestDetail)
const handleViewDetail = async (serialNumber: string) => {
  drawerVisible.value = true
  detailLoading.value = true
  try {
    // 对应后端 @GetMapping("/serial/{serialNumber}")
    const res = await getRequestDetail(serialNumber)
    detailData.value = res.data
  } finally {
    detailLoading.value = false
  }
}

// 推进/更新状态 (对接 updateStatus)
const handleUpdateStatus = async (serialNumber: string, nextStatus: string) => {
  try {
    // 使用正确的函数名
    await updateRequestStatus(serialNumber, nextStatus)
    ElMessage.success(`状态已更新为: ${nextStatus}`)
    loadData()
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

// 删除请求 (对接 deleteRequest)
const handleDelete = (row: any) => {
  ElMessageBox.confirm(`确定要删除流水号为 ${row.serialNumber} 的请求吗？`, '警告', {
    type: 'warning',
    confirmButtonClass: 'el-button--danger',
  }).then(async () => {
    try {
      await deleteRequest(row.serialNumber)
      ElMessage.success('删除成功')
      loadData()
    } catch (error) {
      ElMessage.error('删除失败')
    }
  })
}

onMounted(() => loadData())

const CRITERIA_LABELS: Record<string, string> = {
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
</script>

<template>
  <div class="admin-container">
    <el-card shadow="never" class="filter-card">
      <el-form :inline="true" :model="query" class="search-form">
        <el-form-item label="流水号">
          <el-input v-model="query.serialNumber" placeholder="输入流水号" clearable />
        </el-form-item>
        <el-form-item label="申请人ID">
          <el-input v-model="query.requesterId" placeholder="用户ID" clearable />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="query.status" placeholder="全部状态" clearable style="width: 150px">
            <el-option label="待处理" value="PENDING" />
            <el-option label="处理中" value="PROCESSING" />
            <el-option label="已完成" value="COMPLETED" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="loadData">查询</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-table :data="tableData" v-loading="loading" border stripe class="mt-4">
      <el-table-column prop="serialNumber" label="流水号" width="180" fixed />
      <el-table-column prop="requesterId" label="申请人ID" width="120" />
      <el-table-column prop="createTime" label="申请时间" width="180" />
      <el-table-column label="状态" width="120">
        <template #default="{ row }">
          <el-tag :type="row.status === 'COMPLETED' ? 'success' : 'warning'">
            {{ row.status }}
          </el-tag>
        </template>
      </el-table-column>

      <el-table-column label="操作" min-width="250" fixed="right">
        <template #default="{ row }">
          <el-button size="small" :icon="View" @click="handleViewDetail(row.serialNumber)"
            >详情</el-button
          >

          <el-dropdown
            trigger="click"
            class="ml-2"
            @command="(s: string) => handleUpdateStatus(row.serialNumber, s)"
          >
            <el-button size="small" type="success" :icon="Promotion">推进状态</el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="PROCESSING">设为处理中</el-dropdown-item>
                <el-dropdown-item command="COMPLETED">设为已完成</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>

          <el-button
            size="small"
            type="danger"
            :icon="Delete"
            @click="handleDelete(row)"
            class="ml-2"
            >删除</el-button
          >
        </template>
      </el-table-column>
    </el-table>

    <el-drawer v-model="drawerVisible" title="查收查引请求详情" size="600px">
      <div v-if="detailData" v-loading="detailLoading" class="detail-content">
        <h3>基本信息</h3>
        <el-descriptions :column="1" border>
          <el-descriptions-item label="流水号">{{ detailData.serialNumber }}</el-descriptions-item>
          <el-descriptions-item label="申请人ID">{{ detailData.requesterId }}</el-descriptions-item>
          <el-descriptions-item label="当前状态">
            <el-tag size="small">{{ detailData.status }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="申请时间">{{ detailData.createTime }}</el-descriptions-item>
        </el-descriptions>

        <el-divider />

        <h3>检索标准</h3>
        <div class="criteria-container" v-if="detailData.citationCriteria">
          <template v-for="(label, key) in CRITERIA_LABELS" :key="key">
            <el-tag
              v-if="detailData.citationCriteria[key]"
              type="info"
              class="mr-2 mb-2"
              effect="plain"
            >
              {{ label }}
            </el-tag>
          </template>

          <span
            v-if="!Object.keys(CRITERIA_LABELS).some((key) => detailData.citationCriteria[key])"
            class="text-gray"
          >
            未选择任何检索标准
          </span>
        </div>

        <el-divider />

        <h3>论文条目 ({{ detailData.citationItems?.length || 0 }})</h3>
        <div v-for="(item, idx) in detailData.citationItems" :key="idx" class="paper-item-wrapper">
          <div class="paper-header">
            <el-tag type="primary" effect="dark" size="small" class="mr-2">#{{ idx + 1 }}</el-tag>
            <span class="paper-title">{{ item.title }}</span>
          </div>

          <el-descriptions :column="2" border size="small" class="mt-2">
            <el-descriptions-item label="作者">
              {{ item.authors }}
            </el-descriptions-item>
            <el-descriptions-item label="发表年份">
              {{ item.publicationYear }}
            </el-descriptions-item>

            <el-descriptions-item label="发表刊物" :span="2">
              <span class="publication-name">{{ item.sourcePublications }}</span>
            </el-descriptions-item>

            <el-descriptions-item label="卷 (Volume)">
              {{ item.volume || '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="期 (Issue)">
              {{ item.issue || '-' }}
            </el-descriptions-item>

            <el-descriptions-item label="页码 (Page)">
              {{ item.page || '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="入藏号 (AN)">
              <code class="accession-code">{{ item.accessionNumber || 'N/A' }}</code>
            </el-descriptions-item>

            <el-descriptions-item label="备注" :span="2">
              <span class="text-remark">{{ item.remark || '无备注' }}</span>
            </el-descriptions-item>
          </el-descriptions>
        </div>
      </div>
    </el-drawer>
  </div>
</template>

<style scoped>
.admin-container {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}
.filter-card {
  border-radius: 8px;
}
.mt-4 {
  margin-top: 20px;
}
.ml-2 {
  margin-left: 8px;
}
.detail-content {
  padding: 0 20px;
}
.paper-item {
  padding: 10px;
  border-bottom: 1px solid #eee;
  font-size: 13px;
}

.criteria-container {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.mb-2 {
  margin-bottom: 8px;
}

.text-gray {
  color: #909399;
  font-size: 14px;
}

.paper-item-wrapper {
  margin-bottom: 24px;
  padding: 15px;
  background-color: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
}

.paper-header {
  display: flex;
  align-items: flex-start;
  margin-bottom: 10px;
}

.paper-title {
  font-weight: bold;
  font-size: 14px;
  color: #303133;
  line-height: 1.4;
}

.accession-code {
  background-color: #f4f4f5;
  padding: 2px 4px;
  border-radius: 3px;
  color: #909399;
  font-family: monospace;
}

.text-remark {
  color: #606266;
  font-style: italic;
}

.mt-2 {
  margin-top: 8px;
}
.mr-2 {
  margin-right: 8px;
}
</style>

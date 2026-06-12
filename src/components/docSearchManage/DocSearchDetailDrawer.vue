<script setup lang="ts">
import { ref } from 'vue'
import { Edit, Download } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { CRITERIA_LABELS } from '@/constants'
import CitationReport from '@/utils/CitationReport.vue'
import type { CitationRequestDetail } from '@/types/citation'

defineProps<{
  detailData: CitationRequestDetail | null
  detailLoading: boolean
  isAdmin: boolean
  activeCriteriaColumns: { key: string; label: string }[]
}>()

const emit = defineEmits<{
  openResultEditor: []
}>()

// --- PDF 导出 ---
const pdfReportRef = ref<InstanceType<typeof CitationReport> | null>(null)

function handleDownloadPDF(): void {
  if (pdfReportRef.value) {
    pdfReportRef.value.generatePdf()
  } else {
    ElMessage.warning('PDF 组件未就绪，请稍后重试')
  }
}
</script>

<template>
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
          @click="emit('openResultEditor')"
          class="ml-2"
        >
          录入检索结果
        </el-button>
      </div>
    </div>

    <el-divider content-position="left">检索指标要求</el-divider>
    <div class="criteria-tags">
      <el-tag v-for="col in activeCriteriaColumns" :key="col.key" effect="plain" class="mr-2 mb-2">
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
            {{ CRITERIA_LABELS[res.criteriaKey] }}: {{ res.value }}
          </el-tag>
        </el-descriptions-item>
      </el-descriptions>
    </div>

    <div style="display: none">
      <CitationReport ref="pdfReportRef" v-if="detailData" :report-data="detailData" />
    </div>
  </div>
</template>

<style scoped>
.detail-content {
  padding: 0 20px;
}
.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}
.header-btns {
  display: flex;
  gap: 8px;
}
.criteria-tags {
  margin-bottom: 12px;
}
.paper-item-wrapper {
  margin-bottom: 16px;
}
.paper-index {
  font-weight: bold;
  margin-bottom: 4px;
}
.text-bold {
  font-weight: bold;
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
</style>

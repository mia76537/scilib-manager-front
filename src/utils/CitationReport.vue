<template>
  <div id="pdf-content-wrapper" class="pdf-content">
    <div class="report-container">
      <h1 class="report-title">论文引证检索报告</h1>

      <div class="meta-info">
        <p><strong>流水号:</strong> {{ reportData.serialNumber }}</p>
        <p><strong>申请人ID:</strong> {{ reportData.requesterId }}</p>
        <p><strong>更新时间:</strong> {{ formatTime(reportData.updateTime) }}</p>
      </div>

      <table class="report-table">
        <thead>
          <tr>
            <th style="width: 6%">序号</th>
            <th style="width: 44%">论文详细信息</th>
            <th style="width: 25%">检索指标/次数</th>
            <th style="width: 25%">入藏号</th>
          </tr>
        </thead>
        <tbody>
          <template v-for="(item, index) in reportData.citationItems" :key="item.id">
            <tr v-for="(res, rIdx) in item.results" :key="rIdx">
              <td v-if="rIdx === 0" :rowspan="item.results.length" class="text-center">
                {{ index + 1 }}
              </td>
              <td v-if="rIdx === 0" :rowspan="item.results.length">
                <p class="paper-title">{{ item.title }}</p>
                <p class="paper-detail">作者: {{ item.authors }}</p>
                <p class="paper-detail">
                  刊名: {{ item.sourcePublications }} ({{ item.publicationYear }})
                </p>
                <p v-if="item.doi" class="paper-detail">DOI: {{ item.doi }}</p>
              </td>

              <td class="text-center">{{ formatCriteria(res.criteriaKey) }}: {{ res.value }}</td>

              <td class="text-center">
                {{ res.specificAccessionNumber || '-' }}
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import html2pdf from 'html2pdf.js'

interface ReportData {
  serialNumber: string
  requesterId: string
  createTime: string
  citationItems: any[]
}

const props = defineProps<{
  reportData: ReportData
}>()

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

// 转换函数
const formatCriteria = (key: string) => {
  return CRITERIA_LABELS[key] || key
}

const generatePdf = () => {
  /* 生成 PDF 的核心函数，利用 html2pdf 将指定 DOM 元素转换为 PDF 并下载 */
  const element = document.getElementById('pdf-content-wrapper')
  if (!element) {
    console.error('PDF 生成失败：未找到目标 DOM 元素 #pdf-content-wrapper')
    return
  }
  const opt = {
    margin: 10,
    filename: `Report_${props.reportData.serialNumber}.pdf`,
    image: { type: 'jpeg' as const, quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: { unit: 'mm' as const, format: 'a4' as const, orientation: 'portrait' as const },
  }
  html2pdf().set(opt).from(element).save()
}

const formatTime = (timeStr: string) => {
  if (!timeStr) return 'N/A'
  return new Date(timeStr).toLocaleString()
}

defineExpose({ generatePdf })
</script>

<style scoped>
.pdf-content {
  font-family: 'Microsoft YaHei', sans-serif;
  color: #333;
  padding: 20px;
  background: white;
}
.report-title {
  text-align: center;
  font-size: 22px;
  margin-bottom: 20px;
}
.report-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed; /* 固定布局防止溢出 */
  word-break: break-all; /* 强制换行防止入藏号过长 */
}
.report-table th,
.report-table td {
  border: 1px solid #000; /* 加深边框颜色 */
  padding: 6px;
  font-size: 11px;
  vertical-align: middle;
}
.text-center {
  text-align: center;
}
.paper-title {
  font-weight: bold;
  margin-bottom: 4px;
}
.paper-detail {
  margin: 2px 0;
  color: #666;
}
</style>

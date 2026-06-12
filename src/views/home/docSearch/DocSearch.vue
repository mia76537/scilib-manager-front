<script setup lang="ts">
import { reactive, ref, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import 'element-plus/dist/index.css'
import { User, Search, Document } from '@element-plus/icons-vue'
import { createRequest } from '@/api/citationRequest'
import { searchPapers } from '@/api/paper'
import type { Paper } from '@/types/paper'
import { CRITERIA_LABELS } from '@/types/CRITERIA_LABELS'
import { MESSAGES } from '@/constants/messages'

// +定义收录/引用/指标的类型
interface Criteria {
  // 数据库收录情况
  ssciIdx: boolean
  scieIdx: boolean
  ahciIdx: boolean
  cpcisIdx: boolean
  cpciSshIdx: boolean
  eiCompendexIdx: boolean
  cnkiIdx: boolean
  // 引用情况
  wosCits: boolean
  ssciCits: boolean
  scieCits: boolean
  cnkiCits: boolean
  // 引文情况
  wosRefs: boolean
  ssciRefs: boolean
  scieRefs: boolean
  cnkiRefs: boolean
  // 他引情况
  woscNsc: boolean
  ssciNsc: boolean
  scieNsc: boolean
  cnkiNsc: boolean
  // 其他拓展
  esiHotTopics: boolean
  esiHighlyCited: boolean
  casJournalRanking: boolean
  jreJournalRanking: boolean
  jreImpactFactor: boolean
  cscdJournalSource: boolean
  cssciJournalSource: boolean
  cssciExtendedSource: boolean
  pekingUniversityCoreJournals: boolean
}
// 定义学术条目类型
interface PublicationItem {
  authors: string
  title: string
  sourcePublications: string
  publicationYear: string
  doi: string
  accessionNumber: string
  remark: string
}
// 定义表单整体结构
interface FormData {
  criteria: Criteria
  items: PublicationItem[]
}
// 初始化响应式数据
const loading = ref(false)
const formData = reactive<FormData>({
  criteria: {
    ssciIdx: false,
    scieIdx: false,
    ahciIdx: false,
    cpcisIdx: false,
    cpciSshIdx: false,
    eiCompendexIdx: false,
    cnkiIdx: false,
    wosCits: false,
    ssciCits: false,
    scieCits: false,
    cnkiCits: false,
    wosRefs: false,
    ssciRefs: false,
    scieRefs: false,
    cnkiRefs: false,
    woscNsc: false,
    ssciNsc: false,
    scieNsc: false,
    cnkiNsc: false,
    esiHotTopics: false,
    esiHighlyCited: false,
    casJournalRanking: false,
    jreJournalRanking: false,
    jreImpactFactor: false,
    cscdJournalSource: false,
    cssciJournalSource: false,
    cssciExtendedSource: false,
    pekingUniversityCoreJournals: false,
  },
  items: [
    {
      authors: '',
      title: '',
      sourcePublications: '',
      publicationYear: '',
      doi: '',
      accessionNumber: '',
      remark: '',
    },
  ],
})

// 将 27 个指标按语义分为 5 组
const criteriaGroups = computed(() => [
  {
    title: '数据库收录情况',
    color: '#409eff',
    keys: [
      'ssciIdx',
      'scieIdx',
      'ahciIdx',
      'cpcisIdx',
      'cpciSshIdx',
      'eiCompendexIdx',
      'cnkiIdx',
    ] as (keyof Criteria)[],
  },
  {
    title: '引用情况',
    color: '#67c23a',
    keys: ['wosCits', 'ssciCits', 'scieCits', 'cnkiCits'] as (keyof Criteria)[],
  },
  {
    title: '引文情况',
    color: '#e6a23c',
    keys: ['wosRefs', 'ssciRefs', 'scieRefs', 'cnkiRefs'] as (keyof Criteria)[],
  },
  {
    title: '他引情况',
    color: '#f56c6c',
    keys: ['woscNsc', 'ssciNsc', 'scieNsc', 'cnkiNsc'] as (keyof Criteria)[],
  },
  {
    title: '其他拓展指标',
    color: '#909399',
    keys: [
      'esiHotTopics',
      'esiHighlyCited',
      'casJournalRanking',
      'jreJournalRanking',
      'jreImpactFactor',
      'cscdJournalSource',
      'cssciJournalSource',
      'cssciExtendedSource',
      'pekingUniversityCoreJournals',
    ] as (keyof Criteria)[],
  },
])

// 全选/取消全选某组
const toggleGroup = (keys: (keyof Criteria)[]) => {
  const allChecked = keys.every((k) => formData.criteria[k])
  keys.forEach((k) => {
    formData.criteria[k] = !allChecked
  })
}

const addItem = (): void => {
  formData.items.push({
    authors: '',
    title: '',
    sourcePublications: '',
    publicationYear: '',
    doi: '',
    accessionNumber: '',
    remark: '',
  })
}

const removeItem = (index: number): void => {
  formData.items.splice(index, 1)
}

// --- 弹窗相关响应式变量 ---
const paperDialogVisible = ref(false)
const searchLoading = ref(false)
const dbPapers = ref<Paper[]>([]) // 存储从数据库查出来的文献
const dbSearchKeyword = ref('') // 弹窗内部的搜索框
const activeItemIndex = ref<number | null>(null) // 记录当前操作的是表单中第几个条目

// 2. 打开弹窗的方法
const openPaperPicker = async (index: number) => {
  activeItemIndex.value = index
  paperDialogVisible.value = true
  await fetchDbPapers() // 初始打开时获取全部
}

// 3. 调用已有的 searchPapers 接口
const fetchDbPapers = async () => {
  searchLoading.value = true
  try {
    // 直接使用 paper.ts 里的接口，传入关键词（为空则查全量）
    const res = await searchPapers(dbSearchKeyword.value)
    if (res.code === 200) {
      dbPapers.value = res.data
    }
  } finally {
    searchLoading.value = false
  }
}

// 4. 将 Paper 实体字段映射到 CitationItemDTO 字段
const handleSelectPaper = (paper: Paper) => {
  if (activeItemIndex.value !== null) {
    const target = formData.items[activeItemIndex.value]
    if (!target) return

    // 映射逻辑：将 Paper.java 的字段填入 CitationItemDTO 对应的字段
    target.title = paper.paperTitle ?? ''
    target.authors = paper.paperAuthors ?? ''
    target.sourcePublications = paper.paperSourcePublications ?? ''
    target.publicationYear = paper.paperPublicationYear ?? ''
    target.doi = paper.paperDoi ?? ''
    target.accessionNumber = paper.paperAccessionNumber ?? ''

    paperDialogVisible.value = false
    dbSearchKeyword.value = '' // 重置搜索词
    ElMessage.success(MESSAGES.CITATION_AUTO_FILLED)
  }
}

const resetForm = (): void => {
  ElMessageBox.confirm('确定要清空所有已填写的内容吗？', '提示', { type: 'warning' })
    .then(() => location.reload())
    .catch(() => {}) // 添加 catch 防止报错
}
const submitForm = async () => {
  // 基础校验：至少有一条论文标题
  const hasTitle = formData.items.some((item) => item.title.trim())
  if (!hasTitle) {
    ElMessage.warning('请至少填写一条论文标题')
    return
  }
  try {
    loading.value = true
    // formData 结构需与后端 CreateCitationRequestDTO 对应
    const res = await createRequest(formData)

    // 处理返回结果 )
    if (res.code === 200) {
      ElMessage.success({
        message: '查询提交成功！',
        type: 'success',
      })
      // 提交成功后的操作：如重置表单与跳转
      setTimeout(() => {
        location.reload()
      }, 1500)
    }
  } catch (error: unknown) {
    console.error('Submit Error:', error)
  } finally {
    loading.value = false // 关闭加载动画
  }
}
</script>

<template>
  <div class="form-container">
    <el-card class="main-card">
      <el-form :model="formData" label-width="120px" label-position="top">
        <section class="form-section">
          <div class="section-title">
            <h1>查收查引申请</h1>
          </div>
          <el-row :gutter="20"> </el-row>
        </section>

        <section class="form-section">
          <div class="section-title">
            <el-icon><Search /></el-icon> 检索标准 (Criteria)
          </div>
          <div class="criteria-groups">
            <div
              v-for="group in criteriaGroups"
              :key="group.title"
              class="criteria-group-card"
              :style="{ borderLeftColor: group.color }"
            >
              <div class="group-header">
                <span class="group-title">{{ group.title }}</span>
                <el-button type="primary" link size="small" @click="toggleGroup(group.keys)">
                  全选 / 取消
                </el-button>
              </div>
              <div class="group-checkboxes">
                <el-checkbox
                  v-for="key in group.keys"
                  :key="key"
                  v-model="formData.criteria[key]"
                  border
                  size="small"
                >
                  {{ CRITERIA_LABELS[key] }}
                </el-checkbox>
              </div>
            </div>
          </div>
        </section>

        <section class="form-section">
          <div class="section-title">
            <el-icon><Document /></el-icon> 论文条目 (Items)
            <span class="item-count">共 {{ formData.items.length }} 篇</span>
          </div>
          <transition-group name="list">
            <div v-for="(item, index) in formData.items" :key="index" class="item-card">
              <div class="item-header">
                <el-button
                  type="primary"
                  link
                  icon="Collection"
                  @click="openPaperPicker(index)"
                  style="margin-right: 12px"
                >
                  从库中导入
                </el-button>
                <span class="item-index">#{{ index + 1 }}</span>
                <el-button
                  type="danger"
                  link
                  icon="Delete"
                  @click="removeItem(index)"
                  :disabled="formData.items.length === 1"
                  >删除该条目</el-button
                >
              </div>

              <el-row :gutter="24">
                <el-col :span="24">
                  <el-form-item label="论文标题">
                    <el-input v-model="item.title" placeholder="Full Title of the Paper" />
                  </el-form-item>
                </el-col>
                <el-col :xs="24" :sm="12">
                  <el-form-item label="作者">
                    <el-input v-model="item.authors" placeholder="多个作者用逗号分隔" />
                  </el-form-item>
                </el-col>
                <el-col :xs="24" :sm="12">
                  <el-form-item label="来源出版物">
                    <el-input v-model="item.sourcePublications" />
                  </el-form-item>
                </el-col>
                <el-col :xs="12" :sm="6">
                  <el-form-item label="发表年份">
                    <el-input v-model="item.publicationYear" placeholder="YYYY" />
                  </el-form-item>
                </el-col>
                <el-col :xs="12" :sm="6">
                  <el-form-item label="DOI">
                    <el-input v-model="item.doi" />
                  </el-form-item>
                </el-col>

                <el-col :xs="24" :sm="12">
                  <el-form-item label="入藏号 (Accession No.)">
                    <el-input v-model="item.accessionNumber" />
                  </el-form-item>
                </el-col>
                <el-col :xs="24" :sm="12">
                  <el-form-item label="备注">
                    <el-input v-model="item.remark" type="textarea" :rows="1" />
                  </el-form-item>
                </el-col>
              </el-row>
            </div>
          </transition-group>

          <el-button class="add-btn" dashed @click="addItem" icon="Plus"> 新增论文条目 </el-button>
        </section>

        <div class="sticky-actions">
          <el-button size="large" @click="resetForm" :disabled="loading">重置</el-button>
          <el-button
            type="primary"
            size="large"
            @click="submitForm"
            class="submit-btn"
            :loading="loading"
          >
            提交查询
          </el-button>
        </div>
      </el-form>
    </el-card>
  </div>

  <el-dialog v-model="paperDialogVisible" title="我的文献库" width="60%" destroy-on-close>
    <div style="margin-bottom: 20px; display: flex; gap: 10px">
      <el-input
        v-model="dbSearchKeyword"
        placeholder="搜索标题或关键词..."
        clearable
        @keyup.enter="fetchDbPapers"
      />
      <el-button type="primary" icon="Search" @click="fetchDbPapers">搜索</el-button>
    </div>

    <el-table :data="dbPapers" v-loading="searchLoading" height="350px" stripe>
      <el-table-column prop="paperTitle" label="论文标题" show-overflow-tooltip />

      <el-table-column prop="paperAuthors" label="作者" width="150" />
      <el-table-column prop="paperPublicationYear" label="年份" width="100" align="center" />
      <el-table-column label="操作" width="100" fixed="right" align="center">
        <template #default="scope">
          <el-button type="primary" size="small" @click="handleSelectPaper(scope.row)">
            选择
          </el-button>
        </template>
      </el-table-column>
    </el-table>
  </el-dialog>
</template>

<style scoped>
/* 容器与背景 */
.form-container {
  min-height: 100vh;
  padding: 40px 20px;
  background-color: #f5f7fa;
}

/* 渐变标题栏 */
.glass-header {
  text-align: center;
  margin-bottom: 30px;
}
.glass-header h1 {
  font-size: 2.2rem;
  color: #1a1a1a;
  margin: 0;
  font-weight: 700;
  letter-spacing: 1px;
}
.glass-header p {
  color: #909399;
  margin-top: 5px;
  text-transform: uppercase;
  font-size: 0.85rem;
}

/* 卡片样式 */
.main-card {
  max-width: 1100px;
  margin: 0 auto;
  border-radius: 16px;
  border: none;
  padding: 10px;
}

.form-section {
  margin-bottom: 40px;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 1.1rem;
  font-weight: 600;
  color: #303133;
  margin-bottom: 20px;
  padding-left: 10px;
  border-left: 4px solid #409eff;
}

.item-count {
  font-size: 0.8rem;
  font-weight: normal;
  color: #909399;
  margin-left: 10px;
}

/* 检索标准分组卡片 */
.criteria-groups {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 16px;
}

.criteria-group-card {
  background: #fff;
  border: 1px solid #ebeef5;
  border-left: 4px solid #409eff;
  border-radius: 8px;
  padding: 16px;
  transition: box-shadow 0.3s;
}
.criteria-group-card:hover {
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.group-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px dashed #ebeef5;
}

.group-title {
  font-weight: 600;
  font-size: 0.95rem;
  color: #303133;
}

.group-checkboxes {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

/* 论文条目卡片 */
.item-card {
  position: relative;
  border: 1px solid #e4e7ed;
  padding: 25px;
  margin-bottom: 25px;
  border-radius: 12px;
  background-color: #fff;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.item-card:hover {
  border-color: #dcdfe6;
}
.item-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;
}
.item-index {
  background: #409eff;
  color: white;
  padding: 2px 12px;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: bold;
}

/* 按钮样式 */
.add-btn {
  width: 100%;
  height: 50px;
  border-style: dashed;
  font-size: 1rem;
  color: #606266;
}
.add-btn:hover {
  background: #ecf5ff;
  color: #409eff;
  border-color: #409eff;
}

.sticky-actions {
  position: sticky;
  bottom: 0;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  padding: 20px 0;
  border-top: 1px solid #ebeef5;
  display: flex;
  justify-content: center;
  gap: 20px;
  z-index: 10;
}
.submit-btn {
  padding: 0 60px;
  font-weight: bold;
}

/* 列表动画 */
.list-enter-active,
.list-leave-active {
  transition: all 0.5s ease;
}
.list-enter-from,
.list-leave-to {
  opacity: 0;
  transform: translateX(30px);
}

@media (max-width: 768px) {
  .form-container {
    padding: 10px;
  }
  .item-card {
    padding: 15px;
  }
}

/* 移除 el-menu 折叠时的动画 */
.el-menu-vertical-demo:not(.el-menu--collapse) {
  width: 240px;
}

/* 强制关闭菜单折叠过渡 */
.el-menu-vertical-demo {
  transition: none !important;
}

/* 隐藏可能触发警告的过渡容器 */
.el-menu-collapse-transition {
  display: none !important;
}
</style>

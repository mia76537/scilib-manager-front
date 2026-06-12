/**
 * useDocSearchManageLogic — DocSearchManage 页面的业务逻辑 composable
 * 封装：列表加载、详情抽屉状态、结果编辑、PDF 导出、状态管理
 */
import { ref, reactive, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getRequests,
  updateRequestStatus,
  deleteRequest,
  getRequestDetail,
  submitCitationResults,
} from '@/api/citationRequest'
import { CRITERIA_LABELS, STATUS_MAP } from '@/constants'
import { handleApiError } from '@/utils/errorHandler'
import { MESSAGES } from '@/constants/messages'
import type { CitationRequestSummary, CitationRequestDetail, CitationItemDetail, CitationResultSubmitEntry } from '@/types/citation'

/** 编辑表单的数据结构：{ [itemId]: { [criteriaKey]: { value, specificAccessionNumber } } } */
type EditFormData = Record<string, Record<string, { value: number; specificAccessionNumber: string }>>

export function useDocSearchManageLogic() {
  const loading = ref(false)
  const query = reactive({
    status: '',
    serialNumber: '',
    requesterId: '',
  })
  const tableData = ref<CitationRequestSummary[]>([])

  // --- 详情 ---
  const drawerVisible = ref(false)
  const detailData = ref<CitationRequestDetail | null>(null)
  const detailLoading = ref(false)

  // --- 结果录入 ---
  const resultDialogVisible = ref(false)
  const submitLoading = ref(false)
  const editForm = reactive<EditFormData>({})

  // 活动指标列
  const activeCriteriaColumns = computed(() => {
    if (!detailData.value?.citationCriteria) return []
    return Object.entries(detailData.value.citationCriteria)
      .filter(([key, val]) => val === true && CRITERIA_LABELS[key as keyof typeof CRITERIA_LABELS])
      .map(([key]) => ({ key, label: CRITERIA_LABELS[key as keyof typeof CRITERIA_LABELS] }))
  })

  // --- 方法 ---
  async function loadData(): Promise<void> {
    loading.value = true
    try {
      const res = await getRequests(query)
      tableData.value = Array.isArray(res.data) ? res.data : []
    } catch (error) {
      ElMessage.error(handleApiError(error, MESSAGES.CITATION_REQUEST_LOAD_FAILED))
      tableData.value = []
    } finally {
      loading.value = false
    }
  }

  async function handleViewDetail(serialNumber: string): Promise<void> {
    detailLoading.value = true
    drawerVisible.value = true
    try {
      const res = await getRequestDetail(serialNumber)
      detailData.value = res.data
    } catch (error) {
      ElMessage.error(handleApiError(error, MESSAGES.CITATION_DETAIL_LOAD_FAILED))
    } finally {
      detailLoading.value = false
    }
  }

  function openResultEditor(): void {
    if (!detailData.value) return
    Object.keys(editForm).forEach((key) => delete editForm[key])
    detailData.value.citationItems.forEach((item: CitationItemDetail) => {
      const itemForm: Record<string, { value: number; specificAccessionNumber: string }> = {}
      editForm[item.id] = itemForm
      activeCriteriaColumns.value.forEach((col) => {
        const existing = item.results?.find((r) => r.criteriaKey === col.key)
        itemForm[col.key] = {
          value: existing?.value || 0,
          specificAccessionNumber: existing?.specificAccessionNumber || '',
        }
      })
    })
    resultDialogVisible.value = true
  }

  async function handleSubmitResults(): Promise<void> {
    if (!detailData.value) return
    submitLoading.value = true
    const resultsPayload: CitationResultSubmitEntry[] = []
      Object.keys(editForm).forEach((itemId) => {
        const itemEntry = editForm[itemId]
        if (!itemEntry) return
        Object.keys(itemEntry).forEach((criteriaKey) => {
          const data = itemEntry[criteriaKey]
          if (!data) return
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
      ElMessage.success(MESSAGES.CITATION_RESULT_SAVE_SUCCESS)
      resultDialogVisible.value = false
      await handleViewDetail(detailData.value.serialNumber)
    } catch (error) {
      ElMessage.error(handleApiError(error, MESSAGES.CITATION_RESULT_SAVE_FAILED))
    } finally {
      submitLoading.value = false
    }
  }

  async function handleUpdateStatus(serialNumber: string, status: string): Promise<void> {
    try {
      await updateRequestStatus(serialNumber, status)
      ElMessage.success(MESSAGES.CITATION_STATUS_UPDATE_SUCCESS)
      await loadData()
      if (drawerVisible.value) await handleViewDetail(serialNumber)
    } catch (error) {
      ElMessage.error(handleApiError(error, MESSAGES.CITATION_STATUS_UPDATE_FAILED))
    }
  }

  async function handleDelete(serialNumber: string): Promise<void> {
    try {
      await ElMessageBox.confirm(MESSAGES.CITATION_DELETE_CONFIRM, '提示', { type: 'warning' })
      await deleteRequest(serialNumber)
      ElMessage.success(MESSAGES.CITATION_DELETE_SUCCESS)
      await loadData()
      drawerVisible.value = false
    } catch (error) {
      // 用户取消不处理
    }
  }

  return {
    loading,
    query,
    tableData,
    drawerVisible,
    detailData,
    detailLoading,
    resultDialogVisible,
    submitLoading,
    editForm,
    activeCriteriaColumns,
    loadData,
    handleViewDetail,
    openResultEditor,
    handleSubmitResults,
    handleUpdateStatus,
    handleDelete,
  }
}

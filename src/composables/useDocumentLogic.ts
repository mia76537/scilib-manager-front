/**
 * useDocumentLogic — Documents 页面的业务逻辑 composable
 * 封装：个人文献搜索/分页、学生文献搜索/分页（仅导师）、上传/下载/删除/编辑 API 调用
 */
import { ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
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
import { useAuth } from '@/composables/useAuth'
import { usePagination } from '@/composables/usePagination'
import { useDebounce } from '@/composables/useDebounce'
import { handleApiError } from '@/utils/errorHandler'
import { MESSAGES } from '@/constants/messages'
import type { UploadUserFile } from 'element-plus'
import type { Paper } from '@/types/paper'

export function useDocumentLogic() {
  const { isMentor, userId } = useAuth()

  // --- 个人文献 ---
  const loading = ref(false)
  const searchQuery = ref('')
  const debouncedSearchQuery = useDebounce(searchQuery, 300)
  const tableData = ref<Paper[]>([])

  const {
    currentPage,
    pagedItems: pagedTableData,
    total: personalTotal,
    resetPage: resetPersonalPage,
  } = usePagination(tableData)

  // --- 学生文献 ---
  const studentLoading = ref(false)
  const studentNameQuery = ref('')
  const studentKeywordQuery = ref('')
  const debouncedStudentNameQuery = useDebounce(studentNameQuery, 300)
  const debouncedStudentKeywordQuery = useDebounce(studentKeywordQuery, 300)
  const studentTableData = ref<Paper[]>([])

  const {
    currentPage: studentCurrentPage,
    pagedItems: pagedStudentData,
    total: studentTotal,
    resetPage: resetStudentPage,
  } = usePagination(studentTableData)

  // --- 搜索防抖：监听 debounced 值自动触发搜索 ---
  watch(debouncedSearchQuery, () => {
    loadData()
  })

  watch([debouncedStudentNameQuery, debouncedStudentKeywordQuery], () => {
    if (isMentor.value) {
      loadStudentData()
    }
  })

  // --- 加载个人文献 ---
  async function loadData(): Promise<void> {
    loading.value = true
    try {
      const res = await searchPapers(searchQuery.value)
      tableData.value = res.data ?? []
      resetPersonalPage()
    } catch (error) {
      ElMessage.error(handleApiError(error, MESSAGES.PAPER_LOAD_FAILED))
    } finally {
      loading.value = false
    }
  }

  // --- 加载学生文献 ---
  async function loadStudentData(): Promise<void> {
    if (!isMentor.value) return
    studentLoading.value = true
    try {
      const hasName = !!studentNameQuery.value.trim()
      const hasKeyword = !!studentKeywordQuery.value.trim()
      let res: { data: Paper[] }

      if (!hasName && !hasKeyword) {
        res = await getMentorStudentsPapers()
      } else if (hasName && !hasKeyword) {
        res = await searchMentorStudentsPapersByStudent(studentNameQuery.value.trim())
      } else if (!hasName && hasKeyword) {
        res = await searchMentorStudentsPapersByKeyword(studentKeywordQuery.value.trim())
      } else {
        res = await searchMentorStudentsPapersByStudent(studentNameQuery.value.trim())
        const kw = studentKeywordQuery.value.trim().toLowerCase()
        res.data = res.data.filter((paper: Paper) => {
          if (paper.paperName && paper.paperName.toLowerCase().includes(kw)) return true
          if (paper.keyWords && Array.isArray(paper.keyWords)) {
            return paper.keyWords.some((w: string) => w.toLowerCase().includes(kw))
          }
          return false
        })
      }

      studentTableData.value = res.data ?? []
      resetStudentPage()
    } catch (error) {
      ElMessage.error(handleApiError(error, MESSAGES.STUDENT_PAPER_LOAD_FAILED))
    } finally {
      studentLoading.value = false
    }
  }

  // --- 删除 ---
  async function handleDelete(row: Paper): Promise<void> {
    try {
      await ElMessageBox.confirm(MESSAGES.PAPER_DELETE_CONFIRM(row.paperName), '警告', {
        type: 'warning',
      })
      await deletePaper(row.id)
      ElMessage.success(MESSAGES.PAPER_DELETE_SUCCESS)
      await loadData()
    } catch (error) {
      if (error !== 'cancel') {
        ElMessage.error(handleApiError(error, MESSAGES.PAPER_DELETE_FAILED))
      }
    }
  }

  // --- 上传 ---
  const uploadVisible = ref(false)
  const fileList = ref<UploadUserFile[]>([])
  const uploading = ref(false)

  async function submitUpload(): Promise<void> {
    if (!fileList.value[0]?.raw) {
      ElMessage.warning(MESSAGES.PAPER_SELECT_FILE)
      return
    }
    const formData = new FormData()
    formData.append('file', fileList.value[0].raw)
    uploading.value = true
    try {
      await uploadPaperApi(formData)
      ElMessage.success(MESSAGES.PAPER_UPLOAD_SUCCESS)
      uploadVisible.value = false
      fileList.value = []
      await loadData()
    } catch (error) {
      ElMessage.error(handleApiError(error, MESSAGES.PAPER_UPLOAD_FAILED))
    } finally {
      uploading.value = false
    }
  }

  // --- 下载 ---
  async function handleDownload(row: Paper): Promise<void> {
    try {
      const response = await downloadPaperApi(row.id, userId.value)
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

  // --- 复制引文 ---
  function copyCitation(citation: string): void {
    if (!citation) {
      ElMessage.warning(MESSAGES.PAPER_NO_CITATION)
      return
    }
    const input = document.createElement('textarea')
    input.value = citation
    document.body.appendChild(input)
    input.select()
    try {
      if (document.execCommand('copy')) {
        ElMessage.success(MESSAGES.PAPER_CITATION_COPIED)
      }
    } catch {
      ElMessage.error(MESSAGES.PAPER_COPY_FAILED)
    } finally {
      document.body.removeChild(input)
    }
  }

  // --- 查看引文 ---
  function showCitation(row: Paper): void {
    ElMessageBox.alert(row.paperCitation || '暂无引文数据', MESSAGES.CITATION_DIALOG_TITLE, {
      confirmButtonText: MESSAGES.CITATION_DIALOG_CLOSE,
    })
  }

  // --- 编辑 ---
  const editVisible = ref(false)
  const editLoading = ref(false)
  const editForm = ref({
    id: 0,
    paperName: '',
    paperTitle: '',
    paperAuthors: '',
    keyWords: [] as string[],
    keyWordsRaw: '',
  })

  function handleEdit(row: Paper): void {
    editForm.value = {
      id: row.id,
      paperName: row.paperName,
      paperTitle: row.paperTitle || '',
      paperAuthors: row.paperAuthors || '',
      keyWords: row.keyWords || [],
      keyWordsRaw: row.keyWords ? row.keyWords.join(', ') : '',
    }
    editVisible.value = true
  }

  async function submitEdit(): Promise<void> {
    editLoading.value = true
    try {
      const updatedData = {
        ...editForm.value,
        keyWords: editForm.value.keyWordsRaw
          .split(/[,，]/)
          .map((s: string) => s.trim())
          .filter((s: string) => s),
      }
      await updatePaperMetadata(editForm.value.id, updatedData)
      ElMessage.success(MESSAGES.PAPER_METADATA_UPDATE_SUCCESS)
      editVisible.value = false
      await loadData()
    } catch (error) {
      ElMessage.error(handleApiError(error, MESSAGES.PAPER_METADATA_UPDATE_FAILED))
    } finally {
      editLoading.value = false
    }
  }

  return {
    // 个人文献
    loading,
    searchQuery,
    tableData,
    currentPage,
    pagedTableData,
    personalTotal,
    loadData,
    // 学生文献
    studentLoading,
    studentNameQuery,
    studentKeywordQuery,
    studentTableData,
    studentCurrentPage,
    pagedStudentData,
    studentTotal,
    loadStudentData,
    // 通用操作
    isMentor,
    copyCitation,
    showCitation,
    handleDelete,
    handleDownload,
    handleEdit,
    // 上传
    uploadVisible,
    fileList,
    uploading,
    submitUpload,
    // 编辑
    editVisible,
    editLoading,
    editForm,
    submitEdit,
  }
}

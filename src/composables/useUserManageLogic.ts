/**
 * useUserManageLogic — UserManage 页面的业务逻辑 composable
 * 封装：用户列表加载、搜索过滤、CRUD 操作
 */
import { ref, reactive, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { listUsers, addUser, updateUser, deleteUser } from '@/api/user'
import { getTargetUserInterests } from '@/api/userinterests'
import { handleApiError } from '@/utils/errorHandler'
import { MESSAGES } from '@/constants/messages'
import { useAuth } from '@/composables/useAuth'
import type { InterestProfileItem } from '@/types/user'

export interface User {
  userId: string
  userName: string
  password?: string
  role: 'ADMIN' | 'MENTOR' | 'STUDENT'
  mentorId?: string
}

export { type InterestProfileItem }

export function useUserManageLogic() {
  const { isAdmin, isMentor } = useAuth()

  const loading = ref(false)
  const allUsers = ref<User[]>([])
  const dialogVisible = ref(false)
  const isEdit = ref(false)
  const submitLoading = ref(false)
  const searchId = ref('')
  const searchName = ref('')

  const userForm = reactive<User>({
    userId: '',
    userName: '',
    password: '',
    role: 'STUDENT',
    mentorId: '',
  })

  // --- 权限控制 ---
  const showAdminSection = computed(() => isAdmin.value)
  const showMentorSection = computed(() => isAdmin.value || isMentor.value)
  const showStudentSection = computed(() => isAdmin.value || isMentor.value)

  // --- 搜索过滤 ---
  const filteredUsers = computed(() => {
    return allUsers.value.filter((user) => {
      const matchId = user.userId.toLowerCase().includes(searchId.value.toLowerCase())
      const matchName = user.userName.toLowerCase().includes(searchName.value.toLowerCase())
      return matchId && matchName
    })
  })

  const adminUsers = computed(() => filteredUsers.value.filter((u) => u.role === 'ADMIN'))
  const mentorUsers = computed(() => filteredUsers.value.filter((u) => u.role === 'MENTOR'))
  const studentUsers = computed(() => filteredUsers.value.filter((u) => u.role === 'STUDENT'))

  // --- 画像 ---
  const profileVisible = ref(false)
  const profileLoading = ref(false)
  const currentTargetData = ref<InterestProfileItem[]>([])

  // --- 方法 ---
  async function loadData(): Promise<void> {
    loading.value = true
    try {
      const res = await listUsers()
      // 后端直接返回 JSON 数组；若被意外包装（如 Result 对象），此处兜底
      if (Array.isArray(res)) {
        allUsers.value = res
      } else if (res && Array.isArray((res as Record<string, unknown>).data)) {
        // 兼容后端返回 Result<List<User>> 的情况
        allUsers.value = (res as Record<string, unknown>).data as User[]
      } else {
        console.error('[UserManage] 获取用户列表返回非预期格式:', res)
        allUsers.value = []
      }
    } catch (error: unknown) {
      console.error('[UserManage] 获取用户列表失败:', error)
      ElMessage.error(handleApiError(error, MESSAGES.USER_LOAD_FAILED))
    } finally {
      loading.value = false
    }
  }

  function handleAdd(): void {
    isEdit.value = false
    Object.assign(userForm, {
      userId: '',
      userName: '',
      password: '',
      role: 'STUDENT' as const,
      mentorId: '',
    })
    dialogVisible.value = true
  }

  function handleEdit(row: User): void {
    isEdit.value = true
    Object.assign(userForm, { ...row })
    dialogVisible.value = true
  }

  async function submitForm(): Promise<void> {
    if (!userForm.userId || !userForm.userName) {
      ElMessage.warning(MESSAGES.USER_FILL_REQUIRED)
      return
    }
    submitLoading.value = true
    try {
      if (isEdit.value) {
        await updateUser(userForm.userId, userForm)
        ElMessage.success(MESSAGES.USER_UPDATE_SUCCESS)
      } else {
        await addUser(userForm)
        ElMessage.success(MESSAGES.USER_CREATE_SUCCESS)
      }
      dialogVisible.value = false
      await loadData()
    } catch (error: unknown) {
      ElMessage.error(handleApiError(error, MESSAGES.OPERATION_FAILED))
    } finally {
      submitLoading.value = false
    }
  }

  async function handleDelete(row: User): Promise<void> {
    // 第一步：确认框
    try {
      await ElMessageBox.confirm(MESSAGES.USER_DELETE_CONFIRM(row.userName), '警告', {
        type: 'warning',
      })
    } catch {
      // 用户点击取消，不做任何操作
      return
    }

    // 第二步：实际删除
    try {
      await deleteUser(row.userId)
      ElMessage.success(MESSAGES.USER_DELETE_SUCCESS)
      await loadData()
    } catch (error: unknown) {
      console.error('[UserManage] 删除用户失败:', error)
      ElMessage.error(handleApiError(error, MESSAGES.USER_DELETE_FAILED))
    }
  }

  async function handleViewProfile(row: User): Promise<void> {
    profileVisible.value = true
    profileLoading.value = true
    currentTargetData.value = []
    try {
      const res = await getTargetUserInterests(row.userId)
      currentTargetData.value = JSON.parse(res.data) as InterestProfileItem[]
    } catch (e) {
      console.error('加载画像失败', e)
    } finally {
      profileLoading.value = false
    }
  }

  return {
    loading,
    allUsers,
    dialogVisible,
    isEdit,
    submitLoading,
    searchId,
    searchName,
    userForm,
    showAdminSection,
    showMentorSection,
    showStudentSection,
    filteredUsers,
    adminUsers,
    mentorUsers,
    studentUsers,
    profileVisible,
    profileLoading,
    currentTargetData,
    loadData,
    handleAdd,
    handleEdit,
    submitForm,
    handleDelete,
    handleViewProfile,
  }
}

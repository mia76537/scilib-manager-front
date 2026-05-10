<script setup lang="ts">
import { ref, onMounted, reactive, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Plus } from '@element-plus/icons-vue'
import { listUsers, addUser, updateUser, deleteUser } from '@/api/user'
import { getTargetUserInterests } from '@/api/userinterests'
import InterestProfileDisplay from '@/components/InterestProfileDisplay.vue' // 引入新封装的组件

// 定义用户接口，解决 TS 的 never 类型报错
interface User {
  userId: string
  userName: string
  password?: string
  role: 'ADMIN' | 'MENTOR' | 'STUDENT'
  mentorId?: string
}

// 1. 先尝试获取 user_info 字符串
const userInfoStr = sessionStorage.getItem('user_info')

// 2. 解析 JSON 并提取 role (增加容错处理)
const getRoleFromStorage = () => {
  if (userInfoStr) {
    try {
      const userInfo = JSON.parse(userInfoStr)
      // 假设你的 JSON 结构里角色字段叫 role (请根据实际后端返回字段名微调，如 userInfo.userRole)
      return userInfo.role || userInfo.userRole || 'STUDENT'
    } catch (e) {
      console.error('解析 user_info 失败:', e)
      return 'STUDENT'
    }
  }
  return 'STUDENT'
}

const currentUserRole = ref(getRoleFromStorage())

// 打印一下看看结果，方便调试
console.log('当前用户角色是:', currentUserRole.value)

const showAdminSection = computed(() => currentUserRole.value === 'ADMIN')
const showMentorSection = computed(() => currentUserRole.value === 'ADMIN')
const showStudentSection = computed(() => {
  // 管理员和导师都可以看到学生区块
  return currentUserRole.value === 'ADMIN' || currentUserRole.value === 'MENTOR'
})

const loading = ref(false)
const allUsers = ref<User[]>([]) // 明确指定类型为 User 数组
const dialogVisible = ref(false)
const isEdit = ref(false)
const submitLoading = ref(false)

// 搜索关键字
const searchId = ref('')
const searchName = ref('')

const userForm = reactive<User>({
  userId: '',
  userName: '',
  password: '',
  role: 'STUDENT',
  mentorId: '',
})

// 先按搜索框内容过滤，再按角色分表
const filteredUsers = computed(() => {
  return allUsers.value.filter((user) => {
    const matchId = user.userId.toLowerCase().includes(searchId.value.toLowerCase())
    const matchName = user.userName.toLowerCase().includes(searchName.value.toLowerCase())
    return matchId && matchName
  })
})

// 分开三行列表的数据源
const adminUsers = computed(() => filteredUsers.value.filter((u) => u.role === 'ADMIN'))
const mentorUsers = computed(() => filteredUsers.value.filter((u) => u.role === 'MENTOR'))
const studentUsers = computed(() => filteredUsers.value.filter((u) => u.role === 'STUDENT'))

// 3. API 交互逻辑 (
const loadData = async () => {
  loading.value = true
  try {
    const res = await listUsers()
    // 后端已经根据角色返回了不同的列表：
    // ADMIN 得到的是全量
    // MENTOR 得到的是其名下学生列表
    allUsers.value = res
  } catch (error: any) {
    ElMessage.error(error.message || '获取用户列表失败')
  } finally {
    loading.value = false
  }
}

const handleAdd = () => {
  isEdit.value = false
  Object.assign(userForm, { userId: '', userName: '', password: '', role: 'STUDENT', mentorId: '' })
  dialogVisible.value = true
}

const handleEdit = (row: User) => {
  isEdit.value = true
  Object.assign(userForm, { ...row })
  dialogVisible.value = true
}

const submitForm = async () => {
  if (!userForm.userId || !userForm.userName) return ElMessage.warning('请填写必要信息')

  submitLoading.value = true
  try {
    if (isEdit.value) {
      await updateUser(userForm.userId, userForm) // 对应 PUT /api/users/{id}
      ElMessage.success('更新成功')
    } else {
      await addUser(userForm) // 对应 POST /api/users
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    loadData()
  } catch (error: any) {
    ElMessage.error(error.response?.data || '操作失败')
  } finally {
    submitLoading.value = false
  }
}

const handleDelete = (row: User) => {
  ElMessageBox.confirm(`确定要删除用户 ${row.userName} 吗？`, '警告', { type: 'warning' }).then(
    async () => {
      try {
        await deleteUser(row.userId) // 对应 DELETE /api/users/{id}
        ElMessage.success('删除成功')
        loadData()
      } catch (error: any) {
        ElMessage.error(error.response?.data || '删除失败')
      }
    },
  )
}

onMounted(loadData)

const profileVisible = ref(false)
const currentSelectedUserId = ref('')

const handleViewProfile = async (row: any) => {
  profileVisible.value = true
  profileLoading.value = true
  currentTargetData.value = []
  try {
    const res = await getTargetUserInterests(row.userId)
    currentTargetData.value = JSON.parse(res.data)
  } catch (e) {
    console.error('加载失败')
  } finally {
    profileLoading.value = false
  }
}

const profileLoading = ref(false)
const currentTargetData = ref([])
</script>

<template>
  <div class="user-manager-container">
    <el-card shadow="never" class="filter-card">
      <div class="header-controls">
        <div class="search-inputs">
          <el-input v-model="searchId" placeholder="搜索用户ID" :prefix-icon="Search" clearable />
          <el-input v-model="searchName" placeholder="搜索用户名" :prefix-icon="Search" clearable />
        </div>
        <el-button type="primary" :icon="Plus" @click="handleAdd"> 新增用户 </el-button>
      </div>
    </el-card>
    <pre>{{ userRole }}</pre>
    <div class="table-sections" v-loading="loading">
      <div class="section-block">
        <div class="section-block" v-if="showAdminSection">
          <h3 class="title-text"><el-tag effect="dark">管理员 (ADMIN)</el-tag></h3>
          <el-table :data="adminUsers" border stripe>
            <el-table-column prop="userId" label="用户ID" width="150" />
            <el-table-column prop="userName" label="用户名" />
            <el-table-column label="操作" width="180">
              <template #default="{ row }">
                <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
                <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>

      <div class="section-block" v-if="showMentorSection">
        <h3 class="title-text"><el-tag type="success" effect="dark">导师 (MENTOR)</el-tag></h3>
        <el-table :data="mentorUsers" border stripe>
          <el-table-column prop="userId" label="工号" width="150" />
          <el-table-column prop="userName" label="姓名" />
          <el-table-column label="操作" width="180">
            <template #default="{ row }">
              <el-button link type="success" @click="handleViewProfile(row)">查看画像</el-button>
              <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
              <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="section-block" v-if="showStudentSection">
        <h3 class="title-text"><el-tag type="warning" effect="dark">学生 (STUDENT)</el-tag></h3>
        <el-table :data="studentUsers" border stripe>
          <el-table-column prop="userId" label="学号" width="150" />
          <el-table-column prop="userName" label="姓名" />
          <el-table-column prop="mentorId" label="所属导师ID" />
          <el-table-column label="操作" width="180">
            <template #default="{ row }">
              <el-button link type="success" @click="handleViewProfile(row)">查看画像</el-button>
              <el-button v-if="showAdminSection" link type="primary" @click="handleEdit(row)"
                >编辑</el-button
              >
              <el-button v-if="showAdminSection" link type="danger" @click="handleDelete(row)"
                >删除</el-button
              >
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑' : '新增'" width="450px">
      <el-form :model="userForm" label-width="100px">
        <el-form-item label="用户ID" required>
          <el-input v-model="userForm.userId" :disabled="isEdit" />
        </el-form-item>
        <el-form-item label="用户名" required>
          <el-input v-model="userForm.userName" />
        </el-form-item>
        <el-form-item label="密码" required>
          <el-input v-model="userForm.password" type="password" show-password />
        </el-form-item>
        <el-form-item label="角色">
          <el-select v-model="userForm.role" style="width: 100%">
            <el-option label="管理员" value="ADMIN" />
            <el-option label="导师" value="MENTOR" />
            <el-option label="学生" value="STUDENT" />
          </el-select>
        </el-form-item>
        <el-form-item label="导师ID" v-if="userForm.role === 'STUDENT'">
          <el-input v-model="userForm.mentorId" placeholder="输入导师的userId" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="submitForm">确认</el-button>
      </template>
    </el-dialog>
    <el-dialog v-model="profileVisible" title="用户科研画像查看" width="70%">
      <div v-loading="profileLoading">
        <InterestProfileDisplay v-if="currentTargetData.length" :data="currentTargetData" />
        <el-empty v-else description="该用户暂无画像数据" />
      </div>
    </el-dialog>
  </div>
</template>

<style scoped>
.user-manager-container {
  padding: 20px;
}
.filter-card {
  margin-bottom: 20px;
}
.header-controls {
  display: flex;
  justify-content: space-between;
}
.search-inputs {
  display: flex;
  gap: 10px;
}
.search-inputs .el-input {
  width: 180px;
}
.section-block {
  margin-bottom: 30px;
  background: #fff;
  padding: 10px;
  border-radius: 4px;
}
.title-text {
  margin-bottom: 15px;
  border-left: 4px solid #409eff;
  padding-left: 10px;
}
</style>

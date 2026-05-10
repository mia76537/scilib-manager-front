<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { User, Lock, Edit } from '@element-plus/icons-vue'
import { getMyProfile, updateMyProfile, updatePassword } from '@/api/account'
import type { UserProfileDTO, PasswordUpdateDTO } from '@/types/user'

const storedUser = sessionStorage.getItem('user_info')
const currentUser = storedUser ? JSON.parse(storedUser) : { role: 'GUEST' }

const isAdmin = computed(() => currentUser.role === 'ADMIN')

// --- 个人资料逻辑 ---
const profileForm = ref<UserProfileDTO>({
  userId: '',
  userName: '',
  role: '',
  mentorId: '',
})
const loading = ref(false)

const fetchProfile = async () => {
  loading.value = true
  try {
    const res = await getMyProfile()
    // 假设后端返回结构为 Result<UserProfileDTO>，service 层已处理 Result 封装
    profileForm.value = res.data
  } catch (error) {
    ElMessage.error('获取个人资料失败')
  } finally {
    loading.value = false
  }
}

const handleUpdateProfile = async () => {
  try {
    await updateMyProfile(profileForm.value)
    ElMessage.success('个人资料更新成功')
    // 更新后刷新本地存储的用户名（如果有需要）
    const stored = sessionStorage.getItem('user_info')
    if (stored) {
      const user = JSON.parse(stored)
      user.userName = profileForm.value.userName
      sessionStorage.setItem('user_info', JSON.stringify(user))
    }
  } catch (error) {
    ElMessage.error('更新失败')
  }
}

// --- 修改密码逻辑 ---
const passwordVisible = ref(false)
const passwordFormRef = ref<FormInstance>()
const passwordData = ref<PasswordUpdateDTO>({
  oldPassword: '',
  newPassword: '',
})

const passwordRules: FormRules = {
  oldPassword: [{ required: true, message: '请输入旧密码', trigger: 'blur' }],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' },
  ],
}

const handlePasswordSubmit = async () => {
  if (!passwordFormRef.value) return
  await passwordFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        await updatePassword(passwordData.value)
        ElMessage.success('密码修改成功，下次登录请使用新密码')
        passwordVisible.value = false
        // 清空表单
        passwordData.value = { oldPassword: '', newPassword: '' }
      } catch (error) {
        ElMessage.error('修改失败，请检查旧密码')
      }
    }
  })
}

onMounted(() => {
  fetchProfile()
})
</script>

<template>
  <div class="account-container" v-loading="loading">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span class="title"
            ><el-icon><User /></el-icon> 个人资料设置</span
          >
        </div>
      </template>

      <el-form :model="profileForm" label-width="100px" class="profile-form">
        <el-form-item label="用户ID">
          <el-input v-model="profileForm.userId" disabled />
          <div class="form-tip">系统唯一标识，不可修改</div>
        </el-form-item>

        <el-form-item label="姓名">
          <el-input v-model="profileForm.userName" placeholder="请输入姓名">
            <template #prefix
              ><el-icon><Edit /></el-icon
            ></template>
          </el-input>
        </el-form-item>

        <el-form-item label="当前角色">
          <el-tag effect="dark">{{ profileForm.role }}</el-tag>
        </el-form-item>

        <el-form-item v-if="!isAdmin" label="所属导师ID">
          <el-input v-model="profileForm.mentorId" disabled />
          <div class="form-tip">归属关系由管理员维护</div>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleUpdateProfile">保存修改</el-button>
          <el-button type="warning" plain @click="passwordVisible = true">修改密码</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-dialog v-model="passwordVisible" title="安全设置 - 修改密码" width="400px">
      <el-form
        ref="passwordFormRef"
        :model="passwordData"
        :rules="passwordRules"
        label-position="top"
      >
        <el-form-item label="旧密码" prop="oldPassword">
          <el-input v-model="passwordData.oldPassword" type="password" show-password />
        </el-form-item>
        <el-form-item label="新密码" prop="newPassword">
          <el-input v-model="passwordData.newPassword" type="password" show-password />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="passwordVisible = false">取消</el-button>
        <el-button type="primary" @click="handlePasswordSubmit">确认修改</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.account-container {
  max-width: 800px;
  margin: 0 auto;
}

.card-header {
  display: flex;
  align-items: center;
}

.title {
  font-size: 18px;
  font-weight: bold;
  display: flex;
  align-items: center;
  gap: 8px;
}

.profile-form {
  margin-top: 20px;
}

.form-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
  line-height: 1;
}

:deep(.el-form-item__label) {
  font-weight: bold;
}
</style>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { loginApi } from '@/api/user'
import { User, Lock } from '@element-plus/icons-vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { AuthService } from '@/services/AuthService'
import { refreshAuth } from '@/composables/useAuth'

const router = useRouter()
const loading = ref(false)
const loginFormRef = ref<FormInstance>()
const isFocus = ref(false)

// 表单数据
const loginForm = reactive({
  userId: '',
  password: '',
})

const loginRules = reactive<FormRules>({
  userId: [
    { required: true, message: '请输入账号', trigger: 'blur' },
    { min: 3, max: 20, message: '账号长度应在 3 到 20 个字符', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于 6 位', trigger: 'blur' },
  ],
})

const handleLogin = async () => {
  if (!loginFormRef.value) return

  // 执行表单校验
  await loginFormRef.value.validate(async (valid) => {
    if (!valid) return

    loading.value = true
    try {
      // 此时 res 已经是后端的响应体，例如 { token: '...', user: {...}, message: '...' }
      const res = await loginApi(loginForm.userId, loginForm.password)

      // 直接判断 res.token (后端直接返回 token)
      if (res && res.token) {
        AuthService.setToken(res.token)
        AuthService.setUser(res.user)
        refreshAuth()

        ElMessage.success('登录成功，正在跳转...')
        router.push('/home')
      } else {
        // 处理后端返回的状态码非成功的情况
        ElMessage.error(res.message || '登录失败')
      }
    } catch (error: unknown) {
      // 如果后端返回 500，会被拦截器拦截并抛出错误
      // error 就是 reject 返回的内容
      ElMessage.error(((error as Record<string, unknown>)?.message as string) || '登录异常')
    } finally {
      loading.value = false
    }
  })
}
</script>

<template>
  <main class="login-wrapper">
    <el-card class="login-card" shadow="always" role="form" aria-labelledby="login-title">
      <template #header>
        <header class="login-header">
          <h1 id="login-title">科研管理系统</h1>
          <p>请验证您的身份以继续</p>
        </header>
      </template>

      <el-form
        ref="loginFormRef"
        :model="loginForm"
        :rules="loginRules"
        label-position="top"
        @submit.prevent="handleLogin"
      >
        <el-form-item label="账号" prop="userId">
          <el-input
            v-model="loginForm.userId"
            placeholder="请输入账号"
            :prefix-icon="User"
            clearable
            autocomplete="username"
            aria-required="true"
          />
        </el-form-item>

        <el-form-item label="密码" prop="password">
          <el-input
            v-model="loginForm.password"
            :type="isFocus ? 'password' : 'text'"
            placeholder="请输入密码"
            :prefix-icon="Lock"
            show-password
            autocomplete="new-password"
            @focus="isFocus = true"
            @blur="isFocus = false"
          />
        </el-form-item>

        <div class="login-footer">
          <el-button
            type="primary"
            class="login-submit-btn"
            :loading="loading"
            native-type="submit"
          >
            {{ loading ? '身份验证中...' : '立即登录' }}
          </el-button>
        </div>
      </el-form>
    </el-card>
  </main>
</template>

<style scoped>
/* 容器全屏居中 */
.login-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  width: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.login-card {
  width: 100%;
  max-width: 420px;
  border-radius: 12px;
  border: none;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.login-header {
  text-align: center;
  padding: 10px 0;
}

.login-header h1 {
  margin: 0;
  color: #409eff;
  font-size: 1.6rem;
  letter-spacing: 1px;
}

.login-header p {
  margin: 8px 0 0;
  color: #909399;
  font-size: 0.9rem;
}

.login-footer {
  margin-top: 24px;
}

.login-submit-btn {
  width: 100%;
  height: 44px;
  font-size: 1rem;
  font-weight: 500;
  border-radius: 6px;
  transition: transform 0.2s ease;
}

.login-submit-btn:active {
  transform: scale(0.98);
}

/* 提升表单标签的可读性 */
:deep(.el-form-item__label) {
  font-weight: bold;
  color: #606266;
  margin-bottom: 6px !important;
}

/* 适配移动端 */
@media (max-width: 480px) {
  .login-card {
    width: 90%;
    margin: 0 auto;
  }
}
</style>

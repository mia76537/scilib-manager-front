/**
 * Pinia Auth Store — 全局认证状态管理
 * 使用 Setup Store 语法（defineStore + Composition API）
 * 内部使用 AuthService 进行持久化
 */
import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { AuthService } from '@/services/AuthService'
import type { UserProfileDTO } from '@/types/user'

export const useAuthStore = defineStore('auth', () => {
  // --- 状态 ---
  const user = ref<UserProfileDTO | null>(AuthService.getUser())
  const token = ref<string | null>(AuthService.getToken())

  // --- 计算属性 ---
  const isAuthenticated = computed(() => !!token.value && !!user.value)
  const role = computed(() => user.value?.role ?? 'GUEST')
  const isAdmin = computed(() => role.value === 'ADMIN')
  const isMentor = computed(() => role.value === 'MENTOR')
  const isStudent = computed(() => role.value === 'STUDENT')
  const userId = computed(() => user.value?.userId ?? '')
  const userName = computed(() => user.value?.userName ?? '访客')

  // --- 方法 ---
  function login(tokenVal: string, userData: UserProfileDTO): void {
    AuthService.setToken(tokenVal)
    AuthService.setUser(userData)
    token.value = tokenVal
    user.value = userData
  }

  function logout(): void {
    AuthService.clearAuth()
    token.value = null
    user.value = null
  }

  function refreshFromStorage(): void {
    user.value = AuthService.getUser()
    token.value = AuthService.getToken()
  }

  return {
    user,
    token,
    isAuthenticated,
    role,
    isAdmin,
    isMentor,
    isStudent,
    userId,
    userName,
    login,
    logout,
    refreshFromStorage,
  }
})

/**
 * useAuth Composable — 统一的响应式用户认证状态
 * 内部使用 Pinia authStore，对外接口不变
 */
import { storeToRefs } from 'pinia'
import { useAuthStore } from '@/stores/authStore'

/** 刷新用户状态（登录/登出后调用） */
export function refreshAuth(): void {
  useAuthStore().refreshFromStorage()
}

export function useAuth() {
  const store = useAuthStore()
  // storeToRefs 保持 state/getter 的响应式（返回 Ref/ComputedRef），
  // 方法（login/logout）直接从 store 上获取，避免失去 this 绑定
  const { user, isAuthenticated, role, isAdmin, isMentor, isStudent, userId, userName } =
    storeToRefs(store)

  return {
    user,
    isAuthenticated,
    role,
    isAdmin,
    isMentor,
    isStudent,
    userId,
    userName,
    login: store.login,
    logout: store.logout,
  }
}

// src/router/guard.ts
import type { Router } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { ElMessage } from 'element-plus'
import { MESSAGES } from '@/constants/messages'

export function setupGuards(router: Router) {
  router.beforeEach((to, _from, next) => {
    // useAuthStore() 在 beforeEach 回调内调用，此时 Pinia 已安装
    const authStore = useAuthStore()

    // 未登录 → 只能访问登录页
    if (!authStore.isAuthenticated) {
      if (to.path !== '/') {
        return next('/')
      }
      return next()
    }

    // 已登录 → 禁止回到登录页
    if (to.path === '/') {
      return next('/home')
    }

    // 角色权限校验
    const requiredRoles = to.meta.requiredRoles as string[] | undefined
    if (requiredRoles && requiredRoles.length > 0) {
      const userRole = authStore.role
      if (!requiredRoles.includes(userRole)) {
        ElMessage.warning(MESSAGES.NO_PERMISSION)
        return next('/home/overview')
      }
    }

    next()
  })

  router.afterEach((to) => {
    document.title = (to.meta.title as string) || '文献管理系统'
  })
}

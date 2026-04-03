// src/router/guard.ts
import type { Router } from 'vue-router'

export function setupGuards(router: Router) {
  router.beforeEach((to, from, next) => {
    const userInfo = sessionStorage.getItem('user_info');
    //检查 auth_token 是否存在
    const token = sessionStorage.getItem('auth_token');
    if (to.path !== '/' && !token) {
    return next('/');
    }
    // 逻辑 1: 登录拦截
    if (to.path !== '/' && !userInfo) {
      console.warn('未登录，已拦截');
      return next('/');
    }

    // 逻辑 2: 已登录禁止回到登录页
    if (to.path === '/' && userInfo) {
      return next('/home');
    }

    next();
  });

  router.afterEach((to) => {
    // 逻辑 3: 动态修改页面标题
    document.title = (to.meta.title as string) || '文献管理系统';
  });
}
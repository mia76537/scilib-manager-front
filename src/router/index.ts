// src/router/index.ts
import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '../views/LoginView.vue'
import { setupGuards } from './guard' // 引入守卫逻辑

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'login',
      component: LoginView,
      meta: { title: '登录 - 文献管理系统' },
    },
    {
      path: '/home',
      name: 'home',
      component: () => import('../views/HomeView.vue'),
      redirect: '/home/overview', // 访问 /home 时自动跳转到概览页
      children: [
        {
          path: 'overview',
          name: 'overview',
          component: () => import('../views/overview/Overview.vue'),
          meta: { title: '首页概览 - 文献管理系统' },
        },
        {
          path: 'profile',
          name: 'profile',
          component: () => import('../views/home/profile/UserInterests.vue'),
          meta: { title: '成果分析 - 文献管理系统' },
        },
        {
          path: 'documents',
          name: 'documents',
          component: () => import('../views/home/document/Documents.vue'),
          meta: { title: '我的文献 - 文献管理系统' },
        },
        {
          path: 'users',
          name: 'users',
          component: () => import('../views/home/userManage/UserManage.vue'),
          meta: { title: '用户管理 - 文献管理系统', requiredRoles: ['ADMIN', 'MENTOR'] },
        },
        {
          path: 'search',
          name: 'search',
          component: () => import('../views/home/docSearch/DocSearch.vue'),
          meta: { title: '查收查引 - 文献管理系统' },
        },
        {
          path: 'searchManage',
          name: 'searchManage',
          component: () => import('../views/home/docSearchManage/DocSearchManage.vue'),
          meta: { title: '搜引管理 - 文献管理系统', requiredRoles: ['ADMIN', 'MENTOR', 'STUDENT'] },
        },
        {
          path: 'Account',
          name: 'Account',
          component: () => import('../views/home/account/Account.vue'),
          meta: { title: '个人资料 - 文献管理系统' },
        },
        {
          path: 'AdminDocuments',
          name: 'AdminDocuments',
          component: () => import('../views/home/admindocuments/AdminDocuments.vue'),
          meta: { title: '全部文献 - 文献管理系统', requiredRoles: ['ADMIN'] },
        },
      ],
    },
  ],
})

setupGuards(router)
export default router

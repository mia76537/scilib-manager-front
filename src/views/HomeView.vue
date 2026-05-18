<script setup lang="ts">
import { ref, computed } from 'vue' // 引入 computed
import { useRouter, useRoute } from 'vue-router'
import {
  HomeFilled,
  User,
  UserFilled,
  Files,
  SwitchButton,
  Search,
  Menu,
  List,
  TrendCharts,
} from '@element-plus/icons-vue'
const router = useRouter()
const route = useRoute()
const isDrawerOpen = ref(false)
// 获取用户信息
const storedUser = sessionStorage.getItem('user_info')
const user = storedUser ? JSON.parse(storedUser) : { userName: '访客', role: 'GUEST' }
// 权限判断逻辑：只有 ADMIN 角色才返回 true
const isAdmin = computed(() => user.role === 'ADMIN')
const isMentor = computed(() => user.role === 'MENTOR')
const handleLogout = () => {
  sessionStorage.removeItem('user_info')
  sessionStorage.removeItem('auth_token')
  router.push('/')
}
</script>

<template>
  <el-container class="home-layout">
    <el-header class="top-bar">
      <div class="logo">
        <el-button class="mobile-menu-btn" :icon="Menu" circle @click="isDrawerOpen = true" />
        <el-icon :size="20" class="logo-icon">
          <Files />
        </el-icon>
        <span>科研管理系统</span>
      </div>
      <div class="user-profile">
        <el-tag type="info" effect="plain" class="user-tag">
          {{ user.userName || '访客' }} ({{ user.role }})
        </el-tag>
        <el-button type="danger" size="small" plain :icon="SwitchButton" @click="handleLogout">
          退出
        </el-button>
      </div>
    </el-header>

    <el-container class="main-container">
      <el-aside width="240px" class="sidebar">
        <el-menu
          :default-active="route.path"
          router
          class="el-menu-vertical"
          background-color="#2d3436"
          text-color="#fff"
          active-text-color="#667eea"
        >
          <el-menu-item index="/home/overview">
            <el-icon><HomeFilled /></el-icon>
            <span>首页概览</span>
          </el-menu-item>

          <el-menu-item v-if="!isAdmin" index="/home/profile">
            <el-icon><User /></el-icon>
            <span>成果分析</span>
          </el-menu-item>

          <el-menu-item v-if="!isAdmin" index="/home/documents">
            <el-icon><Files /></el-icon>
            <span>文献管理</span>
          </el-menu-item>

          <el-menu-item v-if="isAdmin" index="/home/AdminDocuments">
            <el-icon><Files /></el-icon>
            <span>全部文献</span>
          </el-menu-item>

          <el-menu-item v-if="isAdmin || isMentor" index="/home/users">
            <el-icon><UserFilled /></el-icon>
            <span>用户管理</span>
          </el-menu-item>

          <el-menu-item v-if="!isAdmin" index="/home/search">
            <el-icon><Search /></el-icon>
            <span>查收查引</span>
          </el-menu-item>
          <el-menu-item index="/home/searchManage">
            <el-icon><List /></el-icon>
            <span>收引管理</span>
          </el-menu-item>
          <el-menu-item index="/home/Account">
            <el-icon><User /></el-icon> <span>个人资料</span>
          </el-menu-item>
        </el-menu>
      </el-aside>

      <el-drawer
        v-model="isDrawerOpen"
        direction="ltr"
        size="260px"
        :with-header="false"
        class="mobile-drawer"
      >
        <div class="drawer-header">菜单导航区</div>
        <el-menu
          :default-active="route.path"
          router
          @select="isDrawerOpen = false"
          background-color="#2d3436"
          text-color="#fff"
          active-text-color="#667eea"
        >
          <el-menu-item index="/home/overview">
            <el-icon><HomeFilled /></el-icon>
            <span>首页概览</span>
          </el-menu-item>

          <el-menu-item v-if="!isAdmin" index="/home/profile">
            <el-icon><User /></el-icon>
            <span>成果分析</span>
          </el-menu-item>

          <el-menu-item v-if="!isAdmin" index="/home/documents">
            <el-icon><Files /></el-icon>
            <span>文献管理</span>
          </el-menu-item>

          <el-menu-item v-if="isAdmin" index="/home/AdminDocuments">
            <el-icon><Files /></el-icon>
            <span>全部文献</span>
          </el-menu-item>

          <el-menu-item v-if="isAdmin || isMentor" index="/home/users">
            <el-icon><UserFilled /></el-icon>
            <span>用户管理</span>
          </el-menu-item>

          <el-menu-item v-if="!isAdmin" index="/home/search">
            <el-icon><Search /></el-icon>
            <span>查收查引</span>
          </el-menu-item>
          <el-menu-item index="/home/searchManage">
            <el-icon><List /></el-icon>
            <span>收引管理</span>
          </el-menu-item>

          <el-menu-item index="/home/Account">
            <el-icon><TrendCharts /></el-icon> <span>个人资料</span>
          </el-menu-item>
        </el-menu>
      </el-drawer>

      <el-main class="content">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<style scoped>
.home-layout {
  height: 100vh;
  background-color: #f4f7f6;
}

/* 顶部栏 */
.top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #ffffff;
  border-bottom: 1px solid #e6e6e6;
  padding: 0 25px;
}

.logo {
  display: flex;
  align-items: center;
  font-weight: bold;
  font-size: 1.2rem;
  color: #667eea;
}

.logo-icon {
  vertical-align: middle;
  margin-right: 8px;
}

/* 移动端菜单按钮：默认隐藏 */
.mobile-menu-btn {
  display: none;
  margin-right: 15px;
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 15px;
}
.user-tag {
  border-radius: 12px;
  font-weight: 600;
}
/* 侧边栏 */
.sidebar {
  background-color: #2d3436;
}
.el-menu-vertical {
  border-right: none;
  height: 100%;
}
/* 移动端抽屉样式定制 */
:deep(.mobile-drawer) {
  background-color: #2d3436 !important;
}

.drawer-header {
  padding: 20px;
  color: #667eea;
  font-weight: bold;
  border-bottom: 1px solid #3d4547;
}

/* 主内容 */
.content {
  padding: 25px;
  overflow-y: auto;
}

/* --- 响应式核心逻辑 --- */
@media (max-width: 768px) {
  /* 1. 隐藏桌面侧边栏 */
  .sidebar {
    display: none;
  }

  /* 2. 显示移动端菜单按钮 */
  .mobile-menu-btn {
    display: inline-flex;
  }

  /* 3. 调整顶部内边距 */
  .top-bar {
    padding: 0 15px;
  }
}
</style>

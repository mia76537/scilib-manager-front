<script setup lang="ts">
import { computed } from 'vue'
import { HomeFilled } from '@element-plus/icons-vue'

// 从存储中获取用户信息
const storedUser = sessionStorage.getItem('user_info')
const user = storedUser ? JSON.parse(storedUser) : { userName: '访客' }

const currentDate = computed(() => {
  return new Date().toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  })
})
</script>

<template>
  <div>
    <el-card class="welcome-card" :body-style="{ padding: '40px' }">
      <div class="welcome-content">
        <div class="welcome-text">
          <h1>欢迎回来，{{ user.userName }}！</h1>
          <p>今天是 {{ currentDate }}，准备好开始工作了吗？</p>
        </div>
        <div class="welcome-icon">
          <el-icon :size="80" color="rgba(255,255,255,0.3)"><HomeFilled /></el-icon>
        </div>
      </div>
    </el-card>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="8">
        <el-card shadow="hover" class="stat-card">
          <template #header>最近登录</template>
          <span class="stat-val">刚刚</span>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover" class="stat-card">
          <template #header>账号状态</template>
          <el-text type="success" size="large" bold>正常运行</el-text>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover" class="stat-card">
          <template #header>消息通知</template>
          <el-text type="info">暂无未读</el-text>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped>
.welcome-card {
  border: none;
  border-radius: 16px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.welcome-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.welcome-text h1 {
  margin: 0;
  font-size: 2rem;
}

.welcome-text p {
  margin-top: 10px;
  opacity: 0.8;
  font-size: 1.1rem;
}

.stat-card {
  text-align: center;
  border-radius: 12px;
}

.stat-val {
  font-size: 1.2rem;
  font-weight: bold;
}
</style>

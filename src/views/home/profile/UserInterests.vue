<template>
  <el-card class="content-card" shadow="never">
    <template #header>
      <div class="card-header">
        <span>我的科研画像</span>
        <el-button type="primary" size="small" :loading="loading" @click="loadData">刷新</el-button>
      </div>
    </template>

    <el-skeleton :loading="loading" animated>
      <template #template><el-empty description="加载中..." /></template>
      <template #default>
        <InterestProfileDisplay v-if="parsedData.length" :data="parsedData" />
        <el-empty v-else description="暂无数据" />
      </template>
    </el-skeleton>
  </el-card>
</template>

<script setup lang="ts">
import InterestProfileDisplay from '@/components/InterestProfileDisplay.vue'
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
// 引入 ECharts 核心实例，用于配置颜色等
import * as echarts from 'echarts/core'
// 引入接口方法
import { getUserInterests } from '@/api/userinterests'

const loading = ref(false)
const parsedData = ref([])

const loadData = async () => {
  loading.value = true
  try {
    const res = await getUserInterests()
    parsedData.value = JSON.parse(res.data)
  } finally {
    loading.value = false
  }
}

onMounted(loadData)
</script>

<style scoped>
.profile-container {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}

.header-card {
  margin-bottom: 20px;
  border-radius: 8px;
}

.header-card h2 {
  margin: 0;
  font-weight: 500;
  color: #303133;
}

.content-card {
  min-height: 400px;
  border-radius: 8px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.analysis-title {
  margin-bottom: 25px;
  font-size: 16px;
  font-weight: 500;
  color: #303133;
}

.loading-state,
.error-state,
.empty-state {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

/* ECharts 容器样式 */
.chart-container {
  width: 100%;
  height: 400px; /* 给图表一个固定的高度 */
  background-color: #fff;
  border-radius: 8px;
  border: 1px solid #e4e7ed;
  padding: 10px;
  box-sizing: border-box;
}

.chart {
  width: 100%;
  height: 100%;
}

/* 详情列表样式 */
.details-container {
  padding: 10px 0;
}

.interest-item {
  padding: 0 10px;
}

.item-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.item-tag {
  font-size: 14px;
  padding: 0 12px;
  height: 32px;
}

.item-value {
  font-size: 13px;
  color: #909399;
}

.item-description {
  line-height: 1.8;
  font-size: 14px;
  color: #606266;
  margin: 0;
  text-align: justify;
}

.el-divider--horizontal {
  margin: 16px 0;
}

.info-alert {
  margin-top: 30px;
  border-radius: 8px;
}
</style>

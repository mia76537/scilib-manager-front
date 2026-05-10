<template>
  <div class="data-state">
    <el-row :gutter="20">
      <el-col :xs="24" :sm="24" :md="12" :lg="10" :xl="8">
        <div class="chart-container">
          <v-chart class="chart" :option="radarOption" autoresize />
        </div>
      </el-col>

      <el-col :xs="24" :sm="24" :md="12" :lg="14" :xl="16">
        <div class="details-container">
          <el-scrollbar max-height="400px">
            <div v-for="(item, index) in data" :key="index" class="interest-item">
              <div class="item-header">
                <el-tag :type="getTagType(index)" class="item-tag" effect="dark">
                  {{ item.name }}
                </el-tag>
                <span class="item-value">匹配度: {{ (item.value * 100).toFixed(0) }}%</span>
              </div>
              <p class="item-description">{{ item.description }}</p>
              <el-divider v-if="index < data.length - 1" />
            </div>
          </el-scrollbar>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import * as echarts from 'echarts/core'

interface InterestItem {
  name: string
  value: number
  description: string
}

const props = defineProps<{
  data: InterestItem[]
}>()

const getTagType = (index: number) => {
  const types = ['primary', 'success', 'warning', 'danger', 'info']
  return types[index % types.length]
}

const radarOption = computed(() => {
  if (props.data.length === 0) return {}
  const indicators = props.data.map((item) => ({ name: item.name, max: 1 }))
  const seriesData = props.data.map((item) => item.value)

  return {
    title: { text: '科研兴趣分布图', left: 'center', top: 10 },
    tooltip: { trigger: 'item' },
    radar: {
      indicator: indicators,
      radius: '65%',
      center: ['50%', '55%'],
      axisName: { color: '#606266' },
    },
    series: [
      {
        type: 'radar',
        data: [
          {
            value: seriesData,
            name: '匹配度',
            areaStyle: {
              color: new echarts.graphic.RadialGradient(0.5, 0.5, 1, [
                { color: 'rgba(64, 158, 255, 0.2)', offset: 0 },
                { color: 'rgba(64, 158, 255, 0.6)', offset: 1 },
              ]),
            },
          },
        ],
      },
    ],
  }
})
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

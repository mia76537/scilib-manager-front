<template>
  <div class="profile-container">
    <el-card class="content-card" shadow="never">
      <template #header>
        <div class="card-header">
          <span>科研成果可视化</span>
          <el-button type="primary" size="small" :loading="loading" @click="fetchProfile">
            刷新画像
          </el-button>
        </div>
      </template>

      <div v-if="loading" v-loading="loading" class="loading-state">
        <el-empty description="正在生成/读取画像..." />
      </div>

      <div v-else-if="error" class="error-state">
        <el-result icon="error" title="获取失败" :sub-title="error">
          <template #extra>
            <el-button type="primary" @click="fetchProfile">重试</el-button>
          </template>
        </el-result>
      </div>

      <div v-else-if="parsedData.length > 0" class="data-state">
        <div class="analysis-title">基于您的科研成果分析</div>

        <el-row :gutter="20">
          <el-col :xs="24" :sm="24" :md="12" :lg="10" :xl="8">
            <div class="chart-container">
              <v-chart class="chart" :option="radarOption" autoresize />
            </div>
          </el-col>

          <el-col :xs="24" :sm="24" :md="12" :lg="14" :xl="16">
            <div class="details-container">
              <el-scrollbar max-height="400px">
                <div v-for="(item, index) in parsedData" :key="index" class="interest-item">
                  <div class="item-header">
                    <el-tag :type="getTagType(index)" class="item-tag" effect="dark">
                      {{ item.name }}
                    </el-tag>
                    <span class="item-value">匹配度: {{ (item.value * 100).toFixed(0) }}%</span>
                  </div>
                  <p class="item-description">{{ item.description }}</p>
                  <el-divider v-if="index < parsedData.length - 1" />
                </div>
              </el-scrollbar>
            </div>
          </el-col>
        </el-row>

        <el-alert
          title="提示"
          type="info"
          description="该画像根据您近期的论文、项目等科研成果自动生成，仅供参考。"
          show-icon
          :closable="false"
          class="info-alert"
        />
      </div>

      <div v-else class="empty-state">
        <el-empty description="暂无科研兴趣画像数据" />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
// 引入 ECharts 核心实例，用于配置颜色等
import * as echarts from 'echarts/core'
// 引入接口方法 (请根据你实际的文件路径修改)
import { getUserInterestsProfile } from '@/api/profile'

// --- 接口数据类型定义 ---
interface RawApiResponse {
  code: number
  data: string // 注意：后端返回的 data 是一个 JSON 字符串
  message: string
}

interface InterestItem {
  name: string
  value: number // 0-1 之间的浮点数
  description: string
}

// --- 状态变量 ---
const loading = ref(false) // 加载状态
const parsedData = ref<InterestItem[]>([]) // 解析后的结构化数据
const error = ref<string | null>(null) // 错误信息

// --- 获取数据的方法 ---
const fetchProfile = async () => {
  // 开始加载，重置错误和数据状态
  loading.value = true
  error.value = null
  parsedData.value = []

  try {
    // 调用 api/profile.ts 中导出的方法
    // 假设 getUserInterestsProfile 返回的是包含 code/data/message 的对象
    const res = (await getUserInterestsProfile()) as unknown as RawApiResponse

    if (res.code === 200 && res.data) {
      // --- 关键步骤：解析后端返回的嵌套 JSON 字符串 ---
      try {
        const dataArray = JSON.parse(res.data)
        if (Array.isArray(dataArray)) {
          parsedData.value = dataArray
        } else {
          throw new Error('返回的数据格式不是数组')
        }
      } catch (parseErr) {
        console.error('解析 JSON 数据失败:', parseErr)
        error.value = '数据解析失败'
        ElMessage.error(error.value)
      }
    } else {
      error.value = res.message || '获取画像失败'
      ElMessage.error(error.value)
    }
  } catch (err: any) {
    console.error('获取科研画像失败:', err)
    error.value = err.message || '网络繁忙，请稍后再试'
    ElMessage.error(error.value)
  } finally {
    // 无论成功或失败，最后都停止加载状态
    loading.value = false
  }
}

// --- ECharts 雷达图配置 (计算属性) ---
const radarOption = computed(() => {
  if (parsedData.value.length === 0) return {}

  // 1. 准备雷达图的轴 (indicator)
  // 我们需要把 value 统一映射到 0-100 或 0-1 的坐标系
  const indicators = parsedData.value.map((item) => ({
    name: item.name,
    max: 1, // 因为原始数据是 0-1，所以 max 设为 1
  }))

  // 2. 准备数据序列 (series.data)
  const seriesData = parsedData.value.map((item) => item.value)

  // 3. 返回 ECharts 配置项
  return {
    title: {
      text: '科研兴趣分布图',
      left: 'center',
      top: 10,
      textStyle: {
        fontSize: 16,
        fontWeight: '500',
        color: '#303133',
      },
    },
    tooltip: {
      trigger: 'item',
    },
    radar: {
      // 雷达图的指示器（轴）
      indicator: indicators,
      radius: '65%', // 图表半径
      center: ['50%', '55%'], // 中心点
      shape: 'polygon', // 外形：'polygon' 多边形 或 'circle' 圆形
      splitNumber: 5, // 网格格数
      axisName: {
        color: '#606266',
        fontSize: 12,
        formatter: (value: string) => {
          // 如果名字太长，可以在这里进行截断或处理
          return value.length > 8 ? value.slice(0, 7) + '...' : value
        },
      },
      splitArea: {
        areaStyle: {
          color: ['#fff', '#f8f9fa'], // 网格背景颜色
          shadowColor: 'rgba(0, 0, 0, 0.05)',
          shadowBlur: 10,
        },
      },
      axisLine: {
        lineStyle: {
          color: 'rgba(211, 217, 223, 0.8)',
        },
      },
      splitLine: {
        lineStyle: {
          color: 'rgba(211, 217, 223, 0.8)',
        },
      },
    },
    series: [
      {
        name: '科研兴趣画像',
        type: 'radar',
        data: [
          {
            value: seriesData,
            name: '匹配度',
            // 单个多边形的样式
            areaStyle: {
              color: new echarts.graphic.RadialGradient(0.5, 0.5, 1, [
                { color: 'rgba(64, 158, 255, 0.2)', offset: 0 },
                { color: 'rgba(64, 158, 255, 0.6)', offset: 1 },
              ]),
            },
            lineStyle: {
              color: '#409EFF',
              width: 2,
            },
            itemStyle: {
              color: '#409EFF',
            },
            // 在拐点处显示数值
            label: {
              show: true,
              formatter: (params: any) => {
                return (params.value * 100).toFixed(0) + '%'
              },
              fontSize: 10,
              color: '#303133',
            },
          },
        ],
      },
    ],
  }
})

// --- 辅助方法：为 Tag 获取不同的类型 (颜色) ---
const getTagType = (index: number) => {
  const types = ['', 'success', 'warning', 'danger', 'info']
  return types[index % types.length]
}

// --- 生命周期钩子 ---
onMounted(() => {
  // 页面挂载时自动调用接口
  fetchProfile()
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

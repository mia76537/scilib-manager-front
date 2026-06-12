<script setup lang="ts">
import { Search, Delete, View, Promotion } from '@element-plus/icons-vue'
import { STATUS_MAP } from '@/constants'
import type { CitationRequestSummary } from '@/types/citation'

defineProps<{
  loading: boolean
  tableData: CitationRequestSummary[]
  isAdmin: boolean
}>()

const emit = defineEmits<{
  viewDetail: [serialNumber: string]
  updateStatus: [serialNumber: string, status: string]
  delete: [serialNumber: string]
}>()
</script>

<template>
  <el-table :data="tableData" v-loading="loading" class="mt-4" border stripe>
    <el-table-column prop="serialNumber" label="流水号" width="180" />
    <el-table-column prop="requesterId" label="申请人ID" width="120" />
    <el-table-column label="状态" width="100">
      <template #default="{ row }">
        <el-tag :type="STATUS_MAP[row.status]?.type">{{ STATUS_MAP[row.status]?.label }}</el-tag>
      </template>
    </el-table-column>
    <el-table-column prop="createTime" label="申请时间" width="180" />
    <el-table-column label="操作">
      <template #default="{ row }">
        <el-button size="small" :icon="View" @click="emit('viewDetail', row.serialNumber)"
          >详情</el-button
        >
        <el-dropdown v-if="isAdmin" class="ml-2" trigger="click">
          <el-button size="small" type="warning" :icon="Promotion">推进</el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item @click="emit('updateStatus', row.serialNumber, 'PENDING')"
                >设为待处理</el-dropdown-item
              >
              <el-dropdown-item @click="emit('updateStatus', row.serialNumber, 'PROCESSING')"
                >设为处理中</el-dropdown-item
              >
              <el-dropdown-item @click="emit('updateStatus', row.serialNumber, 'COMPLETED')"
                >设为已完成</el-dropdown-item
              >
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        <el-button
          size="small"
          type="danger"
          :icon="Delete"
          class="ml-2"
          @click="emit('delete', row.serialNumber)"
          >删除</el-button
        >
      </template>
    </el-table-column>
  </el-table>
</template>

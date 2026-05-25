<script setup lang="ts">
import { onMounted } from 'vue'
import { Search } from '@element-plus/icons-vue'
import { STATUS_MAP } from '@/constants'
import { useAuth } from '@/composables/useAuth'
import { useDocSearchManageLogic } from '@/composables/useDocSearchManageLogic'
import DocSearchTable from '@/components/docSearchManage/DocSearchTable.vue'
import DocSearchDetailDrawer from '@/components/docSearchManage/DocSearchDetailDrawer.vue'
import DocSearchEditForm from '@/components/docSearchManage/DocSearchEditForm.vue'

const { isAdmin } = useAuth()

const {
  loading,
  query,
  tableData,
  drawerVisible,
  detailData,
  detailLoading,
  resultDialogVisible,
  submitLoading,
  editForm,
  activeCriteriaColumns,
  loadData,
  handleViewDetail,
  openResultEditor,
  handleSubmitResults,
  handleUpdateStatus,
  handleDelete,
} = useDocSearchManageLogic()

onMounted(loadData)
</script>

<template>
  <div class="admin-container">
    <el-card class="filter-card">
      <el-form :inline="true" :model="query">
        <el-form-item label="流水号">
          <el-input v-model="query.serialNumber" placeholder="输入流水号" clearable />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="query.status" placeholder="全部状态" clearable style="width: 120px">
            <el-option
              v-for="(val, key) in STATUS_MAP"
              :key="key"
              :label="val.label"
              :value="key"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="loadData">查询</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <DocSearchTable
      :loading="loading"
      :table-data="tableData"
      :is-admin="isAdmin"
      @view-detail="handleViewDetail"
      @update-status="handleUpdateStatus"
      @delete="handleDelete"
    />

    <el-drawer v-model="drawerVisible" title="申请详情" size="60%" destroy-on-close>
      <DocSearchDetailDrawer
        :detail-data="detailData"
        :detail-loading="detailLoading"
        :is-admin="isAdmin"
        :active-criteria-columns="activeCriteriaColumns"
        @open-result-editor="openResultEditor"
      />
    </el-drawer>

    <DocSearchEditForm
      v-if="resultDialogVisible"
      :detail-data="detailData"
      :active-criteria-columns="activeCriteriaColumns"
      :edit-form="editForm"
      :submit-loading="submitLoading"
      @cancel="resultDialogVisible = false"
      @submit="handleSubmitResults"
    />
  </div>
</template>

<style scoped>
.admin-container {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}
.mt-4 {
  margin-top: 20px;
}
.filter-card {
  margin-bottom: 20px;
}
</style>

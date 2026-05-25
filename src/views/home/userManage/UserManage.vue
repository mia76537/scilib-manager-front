<script setup lang="ts">
import { onMounted } from 'vue'
import { Search, Plus } from '@element-plus/icons-vue'
import { useUserManageLogic } from '@/composables/useUserManageLogic'
import UserTable from '@/components/userManage/UserTable.vue'
import UserEditDialog from '@/components/userManage/UserEditDialog.vue'
import UserProfileDrawer from '@/components/userManage/UserProfileDrawer.vue'

const {
  loading,
  dialogVisible,
  isEdit,
  submitLoading,
  searchId,
  searchName,
  userForm,
  showAdminSection,
  showMentorSection,
  showStudentSection,
  adminUsers,
  mentorUsers,
  studentUsers,
  profileVisible,
  profileLoading,
  currentTargetData,
  loadData,
  handleAdd,
  handleEdit,
  submitForm,
  handleDelete,
  handleViewProfile,
} = useUserManageLogic()

onMounted(loadData)
</script>

<template>
  <div class="user-manager-container">
    <el-card shadow="never" class="filter-card">
      <div class="header-controls">
        <div class="search-inputs">
          <el-input v-model="searchId" placeholder="搜索用户ID" :prefix-icon="Search" clearable />
          <el-input v-model="searchName" placeholder="搜索用户名" :prefix-icon="Search" clearable />
        </div>
        <el-button type="primary" :icon="Plus" @click="handleAdd">新增用户</el-button>
      </div>
    </el-card>

    <div class="table-sections" v-loading="loading">
      <!-- 无可见分区时的回退提示 -->
      <el-empty
        v-if="!showAdminSection && !showMentorSection && !showStudentSection && !loading"
        description="暂无用户数据或您没有查看权限"
      />

      <UserTable
        v-if="showAdminSection"
        :users="adminUsers"
        role-label="管理员 (ADMIN)"
        role-tag-type="danger"
        :show-edit="true"
        :show-delete="true"
        @edit="handleEdit"
        @delete="handleDelete"
      />

      <UserTable
        v-if="showMentorSection"
        :users="mentorUsers"
        role-label="导师 (MENTOR)"
        role-tag-type="success"
        :show-edit="true"
        :show-delete="true"
        :show-profile="true"
        @edit="handleEdit"
        @delete="handleDelete"
        @view-profile="handleViewProfile"
      />

      <UserTable
        v-if="showStudentSection"
        :users="studentUsers"
        role-label="学生 (STUDENT)"
        role-tag-type="warning"
        :show-edit="showAdminSection"
        :show-delete="showAdminSection"
        :show-profile="true"
        id-label="学号"
        @edit="handleEdit"
        @delete="handleDelete"
        @view-profile="handleViewProfile"
      />
    </div>

    <UserEditDialog
      :visible="dialogVisible"
      :is-edit="isEdit"
      :user-form="userForm"
      :submit-loading="submitLoading"
      @update:visible="(v) => (dialogVisible = v)"
      @submit="submitForm"
    />

    <UserProfileDrawer
      :visible="profileVisible"
      :loading="profileLoading"
      :data="currentTargetData"
      @update:visible="(v) => (profileVisible = v)"
    />
  </div>
</template>

<style scoped>
.user-manager-container {
  padding: 20px;
}
.filter-card {
  margin-bottom: 20px;
}
.header-controls {
  display: flex;
  justify-content: space-between;
}
.search-inputs {
  display: flex;
  gap: 10px;
}
.search-inputs .el-input {
  width: 180px;
}
</style>

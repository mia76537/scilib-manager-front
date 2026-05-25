<script setup lang="ts">
import type { User } from '@/composables/useUserManageLogic'

defineProps<{
  users: User[]
  roleLabel: string
  roleTagType: 'danger' | 'success' | 'warning' | 'info' | ''
  showEdit?: boolean
  showDelete?: boolean
  showProfile?: boolean
  idLabel?: string
}>()

const emit = defineEmits<{
  edit: [row: User]
  delete: [row: User]
  viewProfile: [row: User]
}>()
</script>

<template>
  <div class="section-block">
    <h3 class="title-text">
      <el-tag :type="roleTagType" effect="dark">{{ roleLabel }}</el-tag>
    </h3>
    <el-table :data="users" border stripe>
      <el-table-column prop="userId" :label="idLabel || '用户ID'" width="150" />
      <el-table-column prop="userName" label="用户名" />
      <el-table-column v-if="roleLabel.includes('学生')" prop="mentorId" label="所属导师ID" />
      <el-table-column label="操作" width="200">
        <template #default="{ row }">
          <el-button v-if="showProfile" link type="success" @click="emit('viewProfile', row)"
            >查看画像</el-button
          >
          <el-button v-if="showEdit" link type="primary" @click="emit('edit', row)">编辑</el-button>
          <el-button v-if="showDelete" link type="danger" @click="emit('delete', row)"
            >删除</el-button
          >
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<style scoped>
.section-block {
  margin-bottom: 30px;
  background: #fff;
  padding: 10px;
  border-radius: 4px;
}
.title-text {
  margin-bottom: 15px;
  border-left: 4px solid #409eff;
  padding-left: 10px;
}
</style>

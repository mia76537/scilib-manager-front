<script setup lang="ts">
import type { User as UserType } from '@/composables/useUserManageLogic'

defineProps<{
  visible: boolean
  isEdit: boolean
  userForm: UserType
  submitLoading: boolean
}>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
  submit: []
}>()
</script>

<template>
  <el-dialog
    :model-value="visible"
    :title="isEdit ? '编辑' : '新增'"
    width="450px"
    @update:model-value="(v) => emit('update:visible', v)"
  >
    <el-form :model="userForm" label-width="100px">
      <el-form-item label="用户ID" required>
        <el-input v-model="userForm.userId" :disabled="isEdit" />
      </el-form-item>
      <el-form-item label="用户名" required>
        <el-input v-model="userForm.userName" />
      </el-form-item>
      <el-form-item label="密码" required>
        <el-input v-model="userForm.password" type="password" show-password />
      </el-form-item>
      <el-form-item label="角色">
        <el-select v-model="userForm.role" style="width: 100%">
          <el-option label="管理员" value="ADMIN" />
          <el-option label="导师" value="MENTOR" />
          <el-option label="学生" value="STUDENT" />
        </el-select>
      </el-form-item>
      <el-form-item label="导师ID" v-if="userForm.role === 'STUDENT'">
        <el-input v-model="userForm.mentorId" placeholder="输入导师的userId" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="emit('update:visible', false)">取消</el-button>
      <el-button type="primary" :loading="submitLoading" @click="emit('submit')">确认</el-button>
    </template>
  </el-dialog>
</template>

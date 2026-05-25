<script setup lang="ts">
import { Plus } from '@element-plus/icons-vue'
import type { UploadUserFile } from 'element-plus'

defineProps<{
  visible: boolean
  fileList: UploadUserFile[]
  uploading: boolean
}>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
  'update:fileList': [value: UploadUserFile[]]
  submit: []
}>()
</script>

<template>
  <el-dialog
    :model-value="visible"
    title="上传文献"
    width="400px"
    @update:model-value="(val: boolean) => emit('update:visible', val)"
  >
    <el-upload
      drag
      action="#"
      :auto-upload="false"
      :limit="1"
      :file-list="fileList"
      accept=".pdf"
      @update:file-list="(files: UploadUserFile[]) => emit('update:fileList', files)"
    >
      <el-icon class="el-icon--upload"><Plus /></el-icon>
      <div class="el-upload__text">拖拽 PDF 到此处或<em>点击上传</em></div>
    </el-upload>
    <template #footer>
      <el-button @click="emit('update:visible', false)">取消</el-button>
      <el-button type="primary" :loading="uploading" @click="emit('submit')">确认上传</el-button>
    </template>
  </el-dialog>
</template>

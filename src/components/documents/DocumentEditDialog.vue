<script setup lang="ts">
export interface EditFormData {
  id: number
  paperName: string
  paperTitle: string
  paperAuthors: string
  keyWordsRaw: string
}

defineProps<{
  visible: boolean
  loading: boolean
  editForm: EditFormData
}>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
  'update:editForm': [value: EditFormData]
  submit: []
}>()
</script>

<template>
  <el-dialog
    :model-value="visible"
    title="修改文献元数据"
    width="500px"
    @update:model-value="(val: boolean) => emit('update:visible', val)"
  >
    <el-form :model="editForm" label-width="80px">
      <el-form-item label="文件名">
        <el-input
          :model-value="editForm.paperName"
          @update:model-value="
            (val: string) => emit('update:editForm', { ...editForm, paperName: val })
          "
        />
      </el-form-item>
      <el-form-item label="论文标题">
        <el-input
          :model-value="editForm.paperTitle"
          placeholder="AI 提取的标题"
          @update:model-value="
            (val: string) => emit('update:editForm', { ...editForm, paperTitle: val })
          "
        />
      </el-form-item>
      <el-form-item label="作者">
        <el-input
          :model-value="editForm.paperAuthors"
          @update:model-value="
            (val: string) => emit('update:editForm', { ...editForm, paperAuthors: val })
          "
        />
      </el-form-item>
      <el-form-item label="关键词">
        <el-input
          :model-value="editForm.keyWordsRaw"
          placeholder="多个关键词请用逗号分隔"
          type="textarea"
          @update:model-value="
            (val: string) => emit('update:editForm', { ...editForm, keyWordsRaw: val })
          "
        />
        <div style="font-size: 12px; color: #909399; margin-top: 5px">
          修改关键词将触发 AI 重新分析您的科研兴趣，关键词以英文半角逗号隔开
        </div>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="emit('update:visible', false)">取消</el-button>
      <el-button type="primary" :loading="loading" @click="emit('submit')">保存修改</el-button>
    </template>
  </el-dialog>
</template>

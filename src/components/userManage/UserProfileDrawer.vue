<script setup lang="ts">
import InterestProfileDisplay from '@/components/InterestProfileDisplay.vue'

defineProps<{
  visible: boolean
  loading: boolean
  data: any[]
}>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
}>()
</script>

<template>
  <el-dialog
    :model-value="visible"
    title="用户科研画像查看"
    width="70%"
    @update:model-value="(v) => emit('update:visible', v)"
  >
    <div v-loading="loading">
      <InterestProfileDisplay v-if="data && data.length" :data="data" />
      <el-empty v-else description="该用户暂无画像数据" />
    </div>
  </el-dialog>
</template>

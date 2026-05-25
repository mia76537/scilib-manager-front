<script setup lang="ts">
import { onMounted } from 'vue'
import { useDocumentLogic } from '@/composables/useDocumentLogic'
import PersonalDocumentTable from '@/components/documents/PersonalDocumentTable.vue'
import StudentDocumentTable from '@/components/documents/StudentDocumentTable.vue'
import DocumentUploadDialog from '@/components/documents/DocumentUploadDialog.vue'
import DocumentEditDialog from '@/components/documents/DocumentEditDialog.vue'

const {
  loading,
  searchQuery,
  pagedTableData,
  currentPage,
  personalTotal,
  loadData,
  studentLoading,
  studentNameQuery,
  studentKeywordQuery,
  pagedStudentData,
  studentCurrentPage,
  studentTotal,
  loadStudentData,
  isMentor,
  copyCitation,
  showCitation,
  handleDelete,
  handleDownload,
  handleEdit,
  uploadVisible,
  fileList,
  uploading,
  submitUpload,
  editVisible,
  editLoading,
  editForm,
  submitEdit,
} = useDocumentLogic()

onMounted(() => {
  loadData()
  if (isMentor.value) {
    loadStudentData()
  }
})
</script>

<template>
  <div class="documents-container">
    <PersonalDocumentTable
      :loading="loading"
      :search-query="searchQuery"
      :paged-table-data="pagedTableData"
      :current-page="currentPage"
      :total="personalTotal"
      @update:search-query="(v) => (searchQuery = v)"
      @update:current-page="(v) => (currentPage = v)"
      @search="loadData"
      @show-citation="showCitation"
      @copy-citation="copyCitation"
      @download="handleDownload"
      @edit="handleEdit"
      @delete="handleDelete"
      @upload-click="uploadVisible = true"
    />

    <StudentDocumentTable
      v-if="isMentor"
      :loading="studentLoading"
      :student-name-query="studentNameQuery"
      :student-keyword-query="studentKeywordQuery"
      :paged-student-data="pagedStudentData"
      :student-current-page="studentCurrentPage"
      :student-total="studentTotal"
      @update:student-name-query="(v) => (studentNameQuery = v)"
      @update:student-keyword-query="(v) => (studentKeywordQuery = v)"
      @update:student-current-page="(v) => (studentCurrentPage = v)"
      @search="loadStudentData"
      @show-citation="showCitation"
      @copy-citation="copyCitation"
      @download="handleDownload"
    />

    <DocumentUploadDialog
      :visible="uploadVisible"
      :file-list="fileList"
      :uploading="uploading"
      @update:visible="(v) => (uploadVisible = v)"
      @update:file-list="(v) => (fileList = v)"
      @submit="submitUpload"
    />

    <DocumentEditDialog
      :visible="editVisible"
      :loading="editLoading"
      :edit-form="editForm"
      @update:visible="(v) => (editVisible = v)"
      @update:edit-form="(v) => Object.assign(editForm, v)"
      @submit="submitEdit"
    />
  </div>
</template>

<style scoped>
.documents-container {
  padding: 20px;
}
</style>

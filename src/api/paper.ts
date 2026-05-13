import service from './request' // 引入公共拦截器的实例

export const searchPapers = (keyword: string) =>
  service.get('/papers/search', { params: { keyword } })

export const deletePaper = (id: number) => service.delete(`/papers/${id}`)

/**
 * 下载文献
 * @param paperId 文献ID
 * @param userId 当前用户ID（后端校验权限需要）
 */
export const downloadPaperApi = (paperId: number, userId: string) => {
  return service.get(`/papers/${paperId}/download`, {
    params: { userId },
    responseType: 'blob', // 必须指定响应类型为 blob
  })
}

/**
 * 修改文献元数据
 * @param id 文献ID
 * @param data 包含需要修改的字段（paperName, keyWords, paperTitle 等）
 */
export const updatePaperMetadata = (id: number, data: any) =>
  service.put(`/papers/${id}/metadata`, data)

export const uploadPaperApi = (formData: FormData) => {
  return service.post('/papers/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

/**
 * 管理员：获取所有用户的文献
 */
export const getAllPapersAdmin = () => service.get('/papers/admin/all')

/**
 * 管理员：获取指定用户的文献
 */
export const getPapersByUserIdAdmin = (targetUserId: string) =>
  service.get(`/papers/admin/user/${targetUserId}`)

/**
 * 导师：获取名下学生的所有文献
 */
export const getMentorStudentsPapers = () => service.get('/papers/mentor/students-papers')

/**
 * 导师：按关键词搜索学生文献
 */
export const searchMentorStudentsPapersByKeyword = (keyword: string) =>
  service.get('/papers/mentor/search/keyword', { params: { keyword } })

/**
 * 导师：按学生姓名搜索学生文献
 */
export const searchMentorStudentsPapersByStudent = (studentName: string) =>
  service.get('/papers/mentor/search/student', { params: { studentName } })

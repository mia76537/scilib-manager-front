import service from './request'
import type { UpdatePaperMetadataDTO, Paper } from '@/types/paper'
import type { ApiResponse } from '@/types/api'

/**
 * 文献 API 模块 — 对齐后端 PaperController.java
 */

/**
 * 模糊搜索文献（按标题/作者/关键词）
 * @param keyword 搜索关键词
 * 返回 Paper 列表
 */
export const searchPapers = (keyword: string) =>
  service.get<ApiResponse<Paper[]>>('/papers/search', { params: { keyword } })

/**
 * 删除文献
 * @param id 文献主键（后端 Paper.id，Long 自增）
 */
export const deletePaper = (id: number) => service.delete<void>(`/papers/${id}`)

/**
 * 下载文献
 * @param paperId 文献主键（后端 Long）
 * @param userId 当前用户ID（后端校验权限需要）
 * 返回类型：blob（二进制流）
 */
export const downloadPaperApi = (paperId: number, userId: string) => {
  return service.get<Blob>(`/papers/${paperId}/download`, {
    params: { userId },
    responseType: 'blob', // 必须指定响应类型为 blob
  })
}

/**
 * 修改文献元数据
 * @param id 文献主键（后端 Long）
 * @param data 包含需要修改的字段（paperName, keyWords, paperTitle, paperAuthors,
 *             paperSourcePublications, paperPublicationYear, paperDoi, paperAccessionNumber 等）
 */
export const updatePaperMetadata = (id: number, data: UpdatePaperMetadataDTO) =>
  service.put<void>(`/papers/${id}/metadata`, data)

/** 上传文献（multipart/form-data） */
export const uploadPaperApi = (formData: FormData) => {
  return service.post<void>('/papers/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

/** 管理员：获取所有用户的文献 */
export const getAllPapersAdmin = () => service.get<ApiResponse<Paper[]>>('/papers/admin/all')

/**
 * 管理员：获取指定用户的文献
 * @param targetUserId 目标用户的 userId（对应 User.userId，String）
 */
export const getPapersByUserIdAdmin = (targetUserId: string) =>
  service.get<ApiResponse<Paper[]>>(`/papers/admin/user/${targetUserId}`)

/** 导师：获取名下学生的所有文献 */
export const getMentorStudentsPapers = () =>
  service.get<ApiResponse<Paper[]>>('/papers/mentor/students-papers')

/**
 * 导师：按关键词搜索学生文献
 */
export const searchMentorStudentsPapersByKeyword = (keyword: string) =>
  service.get<ApiResponse<Paper[]>>('/papers/mentor/search/keyword', { params: { keyword } })

/**
 * 导师：按学生姓名搜索学生文献
 */
export const searchMentorStudentsPapersByStudent = (studentName: string) =>
  service.get<ApiResponse<Paper[]>>('/papers/mentor/search/student', { params: { studentName } })

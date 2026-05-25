/**
 * 通用 API 响应包装类型
 */
export interface ApiResponse<T = unknown> {
  code: number
  data: T
  message: string
  success?: boolean
}

/** 分页响应 */
export interface PageResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  size: number
  number: number
}

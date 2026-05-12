import service from './request'
import type { CreateCitationRequestDTO } from '@/types/citation.ts'

/**
 * 查收查引请求 API 模块
 * 对齐后端 CitationRequestController.java
 */

/**
 * 1. 创建请求
 * 后端接口：POST /api/citation-requests
 * 说明：仅需传递 DTO，userId 由后端从 RequestAttribute 获取
 */
export const createRequest = (data: CreateCitationRequestDTO) =>
  service.post<any, any>('/citation-requests', data)

/**
 * 2. 推进/更新请求状态
 * 后端接口：PATCH /api/citation-requests/serial/{serialNumber}/status
 * 参数：status (Query Param)
 */
export const updateRequestStatus = (serialNumber: string, status: string) =>
  service.patch<any, void>(`/citation-requests/serial/${serialNumber}/status`, null, {
    params: { status },
  })

/**
 * 3. 删除请求
 * 后端接口：DELETE /api/citation-requests/serial/{serialNumber}
 */
export const deleteRequest = (serialNumber: string) =>
  service.delete<any, void>(`/citation-requests/serial/${serialNumber}`)

/**
 * 4. 获取详情
 * 后端接口：GET /api/citation-requests/serial/{serialNumber}
 * 返回：CitationRequestDetailDTO (包含全量内容)
 */
export const getRequestDetail = (serialNumber: string) =>
  service.get<any, any>(`/citation-requests/serial/${serialNumber}`)

/**
 * 5. 动态条件搜索（列表）
 * 后端接口：GET /api/citation-requests
 * 参数说明：
 * - status: 任务状态 (Optional)
 * - serialNumber: 流水号 (Optional)
 * - requesterId: 请求人ID (管理员筛选用, Optional)
 * 服务层会根据当前 userId 自动判断返回个人列表还是全量列表
 */
export const getRequests = (params?: {
  status?: string
  serialNumber?: string
  requesterId?: string
}) => service.get<any, any[]>('/citation-requests', { params })

/**
 * 6. 提交检索结果
 * 后端接口：POST /api/citation-requests/serial/{serialNumber}/results
 */
export const submitCitationResults = (serialNumber: string, data: any) =>
  service.post<any, any>(`/citation-requests/serial/${serialNumber}/results`, data)

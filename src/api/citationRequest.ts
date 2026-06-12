import service from './request'
import type {
  CreateCitationRequestDTO,
  CitationResultSubmitData,
  CitationRequestDetail,
  CitationRequestSummary,
} from '@/types/citation.ts'
import type { ApiResponse } from '@/types/api'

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
  service.post<ApiResponse<CitationRequestSummary>>('/citation-requests', data)

/**
 * 2. 推进/更新请求状态
 * 后端接口：PATCH /api/citation-requests/serial/{serialNumber}/status
 * @param serialNumber 流水号（32 位唯一字符串）
 * @param status 目标状态：'PENDING' | 'PROCESSING' | 'COMPLETED'（后端 RequestStatus 枚举）
 */
export const updateRequestStatus = (serialNumber: string, status: string) =>
  service.patch<void>(`/citation-requests/serial/${serialNumber}/status`, null, {
    params: { status },
  })

/**
 * 3. 删除请求
 * 后端接口：DELETE /api/citation-requests/serial/{serialNumber}
 */
export const deleteRequest = (serialNumber: string) =>
  service.delete<void>(`/citation-requests/serial/${serialNumber}`)

/**
 * 4. 获取详情（含 citationItems + 已录入的 results）
 * 后端接口：GET /api/citation-requests/serial/{serialNumber}
 * 返回：CitationRequestDetailDTO（继承 CitationRequestSummaryDTO，含全量内容）
 */
export const getRequestDetail = (serialNumber: string) =>
  service.get<ApiResponse<CitationRequestDetail>>(`/citation-requests/serial/${serialNumber}`)

/**
 * 5. 动态条件搜索（列表）
 * 后端接口：GET /api/citation-requests
 * @param params.status 任务状态（可选）：'PENDING' | 'PROCESSING' | 'COMPLETED'
 * @param params.serialNumber 流水号（可选）
 * @param params.requesterId 请求人ID（可选，管理员筛选用）
 * 服务层会根据当前登录用户的 userId 自动判断返回个人列表还是全量列表
 */
export const getRequests = (params?: {
  status?: string
  serialNumber?: string
  requesterId?: string
}) => service.get<ApiResponse<CitationRequestSummary[]>>('/citation-requests', { params })

/**
 * 6. 提交检索结果
 * 后端接口：POST /api/citation-requests/serial/{serialNumber}/results
 * @param serialNumber 流水号
 * @param data 提交数据，结构：{ serialNumber, results: [{ itemId: number, criteriaKey, value: number, specificAccessionNumber }] }
 *   - itemId: CitationItem 的主键 id（后端 Long 类型，前端用 Number() 确保类型）
 *   - criteriaKey: 指标键字符串，如 "wosCits"
 *   - value: Integer 数值（0 表示未检索到）
 *   - specificAccessionNumber: 入藏号字符串
 */
export const submitCitationResults = (serialNumber: string, data: CitationResultSubmitData) =>
  service.post<ApiResponse<void>>(`/citation-requests/serial/${serialNumber}/results`, data)

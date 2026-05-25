/**
 * 请求状态常量 — 统一 RequestStatus 枚举值
 */
export const REQUEST_STATUS = {
  PENDING: 'PENDING',
  PROCESSING: 'PROCESSING',
  COMPLETED: 'COMPLETED',
} as const

export type RequestStatus = (typeof REQUEST_STATUS)[keyof typeof REQUEST_STATUS]

/**
 * 状态到中文标签和 Element Plus Tag 类型的映射
 */
export const STATUS_MAP: Record<
  string,
  { label: string; type: 'info' | 'warning' | 'success' | 'danger' | '' }
> = {
  [REQUEST_STATUS.PENDING]: { label: '待处理', type: 'info' },
  [REQUEST_STATUS.PROCESSING]: { label: '处理中', type: 'warning' },
  [REQUEST_STATUS.COMPLETED]: { label: '已完成', type: 'success' },
}

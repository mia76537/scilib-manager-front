/**
 * 统一错误处理工具
 * 将各种形状的错误对象转为可读的中文字符串
 */
import { MESSAGES } from '@/constants/messages'

/**
 * 从错误对象中提取可读消息
 * 支持 Axios error、Error 实例、字符串等多种形式
 */
export function handleApiError(
  error: unknown,
  fallbackMessage: string = MESSAGES.OPERATION_FAILED,
): string {
  if (!error) return fallbackMessage

  // Axios 响应错误 — error.response?.data?.message
  if (typeof error === 'object' && error !== null) {
    const err = error as Record<string, unknown>

    // response.data.message（拦截器已解包 response.data）
    if (typeof err.message === 'string' && err.message) {
      return err.message
    }

    // response.data（可能是字符串）
    if (typeof err.data === 'string' && err.data) {
      return err.data
    }

    // 标准 Error 对象
    if (err instanceof Error) {
      return err.message || fallbackMessage
    }
  }

  // 纯字符串错误
  if (typeof error === 'string') {
    return error
  }

  return fallbackMessage
}

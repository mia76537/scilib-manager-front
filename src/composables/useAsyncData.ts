/**
 * useAsyncData Composable — 统一 async loading/error 模式
 * 消除 15+ 处重复的 try-catch-finally loading 管理
 */
import { ref, type Ref, type UnwrapRef } from 'vue'
import { ElMessage } from 'element-plus'
import { handleApiError } from '@/utils/errorHandler'

export interface UseAsyncDataOptions {
  /** 失败时的兜底错误消息 */
  errorMessage?: string
  /** 是否在失败时自动弹 toast，默认 true */
  showError?: boolean
  /** 防抖延迟（毫秒），默认 0 不防抖 */
  debounceMs?: number
}

export interface UseAsyncDataReturn<T> {
  loading: Ref<boolean>
  data: Ref<T | null>
  error: Ref<string | null>
  execute: (...args: unknown[]) => Promise<T | null>
}

/**
 * 创建一个异步数据获取组合式函数
 * @param fetchFn 异步获取函数
 * @param options 可选配置
 */
export function useAsyncData<T>(
  fetchFn: (...args: unknown[]) => Promise<T>,
  options: UseAsyncDataOptions = {},
): UseAsyncDataReturn<T> {
  const { errorMessage = '操作失败', showError = true, debounceMs = 0 } = options

  const loading = ref(false)
  const data = ref<T | null>(null) as Ref<T | null>
  const error = ref<string | null>(null)

  let debounceTimer: ReturnType<typeof setTimeout> | null = null

  async function execute(...args: unknown[]): Promise<T | null> {
    // 防抖处理
    if (debounceMs > 0) {
      if (debounceTimer) clearTimeout(debounceTimer)
      return new Promise((resolve) => {
        debounceTimer = setTimeout(async () => {
          resolve(await doExecute(...args))
        }, debounceMs)
      })
    }
    return doExecute(...args)
  }

  async function doExecute(...args: unknown[]): Promise<T | null> {
    loading.value = true
    error.value = null
    try {
      const result = await fetchFn(...args)
      data.value = result as UnwrapRef<T>
      return result
    } catch (e: unknown) {
      const msg = handleApiError(e, errorMessage)
      error.value = msg
      if (showError) {
        ElMessage.error(msg)
      }
      return null
    } finally {
      loading.value = false
    }
  }

  return { loading, data, error, execute }
}

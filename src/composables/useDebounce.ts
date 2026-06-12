/**
 * useDebounce — 通用防抖 composable
 * 对值的变化进行防抖处理，用于搜索输入等场景
 */
import { ref, watch, type Ref } from 'vue'

export function useDebounce<T>(source: Ref<T>, delayMs: number = 300): Ref<T> {
  const debounced = ref<T>(source.value) as Ref<T>
  let timer: ReturnType<typeof setTimeout> | null = null

  watch(source, (newVal) => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      debounced.value = newVal
    }, delayMs)
  })

  return debounced
}

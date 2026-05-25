/**
 * usePagination Composable — 统一分页逻辑
 * 消除 Documents.vue 中两套重复的前端分页计算
 */
import { ref, computed, type Ref, type ComputedRef } from 'vue'

export interface UsePaginationOptions {
  pageSize?: number
}

export interface UsePaginationReturn<T> {
  currentPage: Ref<number>
  pageSize: Ref<number>
  pagedItems: ComputedRef<T[]>
  total: ComputedRef<number>
  resetPage: () => void
}

export function usePagination<T>(
  items: Ref<T[]>,
  options: UsePaginationOptions = {},
): UsePaginationReturn<T> {
  const { pageSize: initialPageSize = 10 } = options

  const currentPage = ref(1)
  const pageSize = ref(initialPageSize)

  const pagedItems = computed(() => {
    const start = (currentPage.value - 1) * pageSize.value
    const end = start + pageSize.value
    return items.value.slice(start, end)
  })

  const total = computed(() => items.value.length)

  function resetPage(): void {
    currentPage.value = 1
  }

  return { currentPage, pageSize, pagedItems, total, resetPage }
}

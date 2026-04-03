import service from './request' // 引入公共拦截器的实例

export const searchPapers = (keyword: string) =>
  service.get('/papers/search', { params: { keyword } })

export const deletePaper = (id: number) => service.delete(`/papers/${id}`)

export const uploadPaperApi = (formData: FormData) => {
  return service.post('/papers/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

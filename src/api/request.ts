import axios, { type AxiosRequestConfig } from 'axios'
import router from '@/router'
import { AuthService } from '@/services/AuthService'

// 创建唯一的实例
const service = axios.create({
  baseURL: '/api',
  timeout: 10000,
})

// 统一的请求拦截器
service.interceptors.request.use((config) => {
  const token = AuthService.getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// 统一的响应拦截器
service.interceptors.response.use(
  (response) => response.data,
  (error) => {
    // 统一处理逻辑
    const { response } = error

    if (response) {
      if (response.status === 401) {
        AuthService.clearAuth()
        router.push('/')
      }
      // 可以在这里统一处理不同状态码，减少组件内的判断
      return Promise.reject(response.data || { message: '请求失败，请稍后再试' })
    } else {
      // 网络错误或其他情况
      return Promise.reject({ message: '网络连接异常' })
    }
  },
)

// 响应拦截器已解包 response.data，此处修正 TS 类型以对齐运行时行为
export default service as {
  get<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<T>
  post<T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>
  put<T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>
  delete<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<T>
  patch<T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>
}

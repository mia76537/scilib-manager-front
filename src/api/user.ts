// 导入公共的 axios 实例
import service from './request'
import type { UserProfileDTO } from '@/types/user'

// 用户基础信息接口
export interface UserInfo {
  userId: string
  userName: string
  role: 'ADMIN' | 'MENTOR' | 'STUDENT'
  mentorId?: string
  password?: string
}

// 统一后端返回格式
export interface LoginResponse {
  success: boolean
  token?: string
  user?: UserInfo
  message?: string
}

export function loginApi(userId: string, password: string) {
  const params = new URLSearchParams()
  params.append('userId', userId)
  params.append('password', password)
  return service.post<LoginResponse>('/auth/login', params)
}

export function listUsers() {
  return service.get<UserInfo[]>('/users')
}

export function addUser(userData: UserInfo) {
  return service.post('/users', userData)
}

export function updateUser(id: string, userData: UserInfo) {
  return service.put(`/users/${id}`, userData)
}

export function deleteUser(id: string) {
  return service.delete(`/users/${id}`)
}

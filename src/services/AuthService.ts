/**
 * 认证服务 — 封装 sessionStorage 操作
 * 提供与存储层解耦的认证信息读写接口
 */
import type { UserProfileDTO } from '@/types/user'

const KEYS = {
  TOKEN: 'auth_token',
  USER: 'user_info',
} as const

export class AuthService {
  // --- Token ---
  static getToken(): string | null {
    return sessionStorage.getItem(KEYS.TOKEN)
  }

  static setToken(token: string): void {
    sessionStorage.setItem(KEYS.TOKEN, token)
  }

  // --- User ---
  static getUser(): UserProfileDTO | null {
    const raw = sessionStorage.getItem(KEYS.USER)
    if (!raw) return null
    try {
      return JSON.parse(raw) as UserProfileDTO
    } catch {
      console.error('解析 user_info 失败，已清除无效数据')
      sessionStorage.removeItem(KEYS.USER)
      return null
    }
  }

  static setUser(user: UserProfileDTO): void {
    sessionStorage.setItem(KEYS.USER, JSON.stringify(user))
  }

  // --- 复合操作 ---
  static isAuthenticated(): boolean {
    return !!AuthService.getToken() && !!AuthService.getUser()
  }

  static clearAuth(): void {
    sessionStorage.removeItem(KEYS.TOKEN)
    sessionStorage.removeItem(KEYS.USER)
  }
}

/** 单例快捷访问 */
export const authService = AuthService

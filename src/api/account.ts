import service from './request'
// 假设对应的 DTO 类型定义在 "@/types/user.ts" 中
import type { UserProfileDTO, PasswordUpdateDTO } from '@/types/user.ts'

/**
 * 个人中心/账户设置 API 模块
 * 对齐后端 ProfileController.java
 */

/**
 * 1. 获取个人信息
 * 后端接口：GET /api/profile
 * 说明：userId 由后端从 RequestAttribute 获取，前端无需显式传递
 * 返回：Result<UserProfileDTO>
 */
export const getMyProfile = () => service.get<any, UserProfileDTO>('/profile')

/**
 * 2. 修改个人信息
 * 后端接口：PUT /api/profile
 * 说明：传递更新后的个人资料 DTO
 * 返回：Result<string> (个人信息更新成功)
 */
export const updateMyProfile = (data: UserProfileDTO) => service.put<any, string>('/profile', data)

/**
 * 3. 修改密码
 * 后端接口：POST /api/profile/password
 * 说明：传递包含旧密码和新密码的 DTO
 * 返回：Result<string> (密码修改成功)
 */
export const updatePassword = (data: PasswordUpdateDTO) =>
  service.post<any, string>('/profile/password', data)

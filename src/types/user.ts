/**
 * 用户相关类型定义
 * 对齐后端 DTO 结构
 */

/**
 * 个人信息 DTO
 * 对应后端 UserProfileDTO.java
 */
export interface UserProfileDTO {
  /** 用户唯一标识（只读展示） */
  userId: string
  /** 用户姓名/昵称（可编辑） */
  userName: string
  /** 用户角色（只读展示，如：ADMIN, USER） */
  role: string
  /** 导师 ID（只读展示，个人不可修改归属关系） */
  mentorId: string
}

/**
 * 密码修改 DTO
 * 对应后端 PasswordUpdateDTO.java
 */
export interface PasswordUpdateDTO {
  /** 旧密码，用于后端校验 */
  oldPassword: string
  /** 新密码 */
  newPassword: string
}

/**
 * 用户科研兴趣画像数据项
 * 用于 InterestProfileDisplay 组件和 useUserManageLogic
 */
export interface InterestProfileItem {
  name: string
  value: number
  description: string
}

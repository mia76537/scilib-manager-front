import service from './request'

/**
 * 获取当前登录用户的科研兴趣画像
 * 对应后端: GET /api/users/interests
 * 后端返回结构为 Result<String>，经过 request.ts 拦截器后直接返回 data 部分
 */
export const getUserInterests = () => {
  return service.get<any, string>('/users/interests')
}

/** 管理员获取指定用户的科研兴趣画像 */
export const getTargetUserInterests = (targetUserId: string) => {
  return service.get<any, string>(`/users/interests/${targetUserId}`)
}

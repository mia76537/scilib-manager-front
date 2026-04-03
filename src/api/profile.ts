import service from './request'

/**
 * 获取当前登录用户的科研兴趣画像
 * 对应后端: GET /api/users/interests
 * 后端返回结构为 Result<String>，经过 request.ts 拦截器后直接返回 data 部分
 */
export const getUserInterestsProfile = () => {
  return service.get<any, string>('/users/interests')
}

/**
 * 统一消息常量 — 消除各处硬编码的中文消息
 * 后续可平滑迁移到 vue-i18n
 */
export const MESSAGES = {
  // 通用
  NETWORK_ERROR: '网络连接异常',
  REQUEST_FAILED: '请求失败，请稍后再试',
  OPERATION_FAILED: '操作失败',

  // 文献相关
  PAPER_LOAD_FAILED: '获取个人文献失败',
  PAPER_DELETE_SUCCESS: '删除成功',
  PAPER_DELETE_FAILED: '删除失败',
  PAPER_UPLOAD_SUCCESS: '上传成功',
  PAPER_UPLOAD_FAILED: '上传失败',
  PAPER_DOWNLOAD_START: '开始下载...',
  PAPER_DOWNLOAD_FAILED: '文件下载失败',
  PAPER_METADATA_UPDATE_SUCCESS: '元数据更新成功',
  PAPER_METADATA_UPDATE_FAILED: '更新失败',
  PAPER_NO_CITATION: '暂无引文信息',
  PAPER_CITATION_COPIED: '引文已复制',
  PAPER_COPY_FAILED: '复制失败',
  STUDENT_PAPER_LOAD_FAILED: '获取学生文献失败',
  ADMIN_PAPER_LOAD_FAILED: '获取全局文献失败，请检查管理员权限',
  PAPER_OWNER_NOT_FOUND: '无法获取文献所有者信息',
  PAPER_SELECT_FILE: '请选择文件',

  // 用户相关
  USER_LOAD_FAILED: '获取用户列表失败',
  USER_DELETE_SUCCESS: '删除成功',
  USER_DELETE_FAILED: '删除失败',
  USER_UPDATE_SUCCESS: '更新成功',
  USER_CREATE_SUCCESS: '创建成功',
  USER_FILL_REQUIRED: '请填写必要信息',
  USER_DELETE_CONFIRM: (name: string) => `确定要删除用户 ${name} 吗？`,

  // 查收查引相关
  CITATION_REQUEST_LOAD_FAILED: '获取申请列表失败',
  CITATION_DETAIL_LOAD_FAILED: '获取详情失败',
  CITATION_RESULT_SAVE_SUCCESS: '结果保存成功',
  CITATION_RESULT_SAVE_FAILED: '保存失败',
  CITATION_STATUS_UPDATE_SUCCESS: '状态更新成功',
  CITATION_STATUS_UPDATE_FAILED: '更新失败',
  CITATION_DELETE_SUCCESS: '删除成功',
  CITATION_DELETE_CONFIRM: '确定要删除该申请吗？此操作不可撤销',
  CITATION_PDF_NOT_READY: '报告组件初始化中，请稍后',
  CITATION_AT_LEAST_ONE_TITLE: '请至少填写一条论文标题',
  CITATION_SUBMIT_SUCCESS: '查询提交成功！',
  CITATION_AUTO_FILLED: '文献信息已自动填充',

  // 认证相关
  LOGIN_SUCCESS: '登录成功，正在跳转...',
  LOGIN_FAILED: '登录失败',
  LOGIN_ERROR: '登录异常',
  LOGOUT_SUCCESS: '已退出登录',
  UNAUTHORIZED: '未登录，已拦截',
  NO_PERMISSION: '您没有权限访问该页面',

  // 论文删除确认
  PAPER_DELETE_CONFIRM: (name: string) => `确定要删除文献《${name}》吗？`,

  // 表单重置确认
  FORM_RESET_CONFIRM: '确定要清空所有已填写的内容吗？',

  // 引文弹窗
  CITATION_DIALOG_TITLE: '文献引文',
  CITATION_DIALOG_CLOSE: '关闭',
} as const

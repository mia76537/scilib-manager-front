## Plan: Vue 前端代码异味消除与架构重构

**TL;DR** — 针对 scilib-manager-front 项目发现的 15+ 处重复代码、3 个巨型组件、缺失的抽象层等问题，分三个阶段系统性重构：先建立基础设施（composables/services/stores），再拆分巨型组件，最后完善类型安全与路由守卫。

---

## Phase 1: 基础设施建立（消除重复，建立抽象）

本阶段所有步骤相互独立，可并行执行。

### Step 1: 创建统一常量文件 `src/constants/`

**目标**：消除 CRITERIA_LABELS 在 3 个文件中的重复定义，统一错误消息和状态常量。

- 新建 `src/constants/index.ts` — 统一导出所有常量
- 新建 `src/constants/messages.ts` — 提取所有硬编码的中文消息（"获取文献失败" 等 20+ 处）
  - 定义 `MESSAGES` 对象，如 `LOAD_FAILED`, `PAPER_LOAD_FAILED`, `DELETE_SUCCESS` 等
- 新建 `src/constants/requestStatus.ts` — 提取 'PENDING'/'PROCESSING'/'COMPLETED' 等状态字符串
- **修改** `src/utils/CitationReport.vue` — 删除本地 `CRITERIA_LABELS`，改为从 `@/constants` 导入
- **修改** `src/views/home/docSearchManage/DocSearchManage.vue` — 删除本地 `CRITERIA_MAP`，改为从 `@/constants` 导入
- `src/types/CRITERIA_LABELS.ts` 保持不变作为权威源，`src/constants/index.ts` 重导出它

**涉及文件**：
- `src/constants/index.ts`（新建）
- `src/constants/messages.ts`（新建）
- `src/constants/requestStatus.ts`（新建）
- `src/utils/CitationReport.vue`（修改）
- `src/views/home/docSearchManage/DocSearchManage.vue`（修改）

**验证**：grep 搜索 `CRITERIA_LABELS` 和 `CRITERIA_MAP` 确认只剩一处定义

---

### Step 2: 创建认证服务 `src/services/AuthService.ts`

**目标**：消除 10+ 处直接的 `sessionStorage.getItem('user_info')` / `sessionStorage.getItem('auth_token')` 调用。

- 新建 `src/services/AuthService.ts`
  - 封装 `getToken()` / `setToken()` / `getUser()` / `setUser()` / `clearAuth()` / `isAuthenticated()`
  - `getUser()` 内部统一 JSON.parse + try-catch，返回 `User | null`
  - 使用 `src/types/user.ts` 中已有的 `UserProfileDTO` 类型
- 新建 `src/services/index.ts` 统一导出

**注意**：此步骤为 Step 3（useAuth composable）和 Step 4（Pinia store）的前置依赖。

**涉及文件**：
- `src/services/AuthService.ts`（新建）
- `src/services/index.ts`（新建）

**验证**：可在浏览器 console 中手动调用 `authService.getUser()` 验证返回正确的用户对象

---

### Step 3: 创建 `useAuth` Composable

**目标**：消除 3+ 处角色判断逻辑重复（`getUserRole()` / `getRoleFromStorage()`），提供统一的响应式用户状态。

- 新建 `src/composables/useAuth.ts`
  - 依赖 Step 2 的 `AuthService`
  - 暴露 `user`（`ComputedRef<User | null>`）、`isAdmin`、`isMentor`、`isStudent`
  - 在模块顶层创建单例 `authService` 实例，确保全局一致
- **修改** `src/views/HomeView.vue` — 删除本地 `storedUser` + `isAdmin`/`isMentor` computed，改用 `useAuth()`
- **修改** `src/views/home/userManage/UserManage.vue` — 删除 `getRoleFromStorage()`，改用 `useAuth()`
- **修改** `src/views/home/document/Documents.vue` — 删除 `getUserRole()`，改用 `useAuth()`

**涉及文件**：
- `src/composables/useAuth.ts`（新建）
- `src/views/HomeView.vue`（修改）
- `src/views/home/userManage/UserManage.vue`（修改）
- `src/views/home/document/Documents.vue`（修改）

**验证**：在三个页面分别确认角色相关功能正常（菜单显示/隐藏、权限按钮等）

---

### Step 4: 创建 `useAsyncData` Composable

**目标**：消除 15+ 处重复的 `loading = true → try/catch → finally { loading = false }` 模式。

- 新建 `src/composables/useAsyncData.ts`
  - 接受 `fetchFn: () => Promise<T>` 和可选的 `errorMessage: string`
  - 返回 `{ loading, data, error, execute }`
  - `execute()` 触发请求，自动管理 loading 状态和错误提示
- 逐组件替换直接 async/await 调用模式

**涉及文件**：
- `src/composables/useAsyncData.ts`（新建）
- `src/views/home/document/Documents.vue`（修改 — 替换 `loadData`/`loadStudentData` 等）
- `src/views/home/docSearch/DocSearch.vue`（修改 — 替换 `fetchDbPapers`）
- `src/views/home/admindocuments/AdminDocuments.vue`（修改 — 替换 `loadAllData`）
- `src/views/home/docSearchManage/DocSearchManage.vue`（修改）
- `src/views/home/userManage/UserManage.vue`（修改）

**验证**：在各页面确认 loading 状态和错误提示正常工作

---

### Step 5: 创建统一错误处理工具 `src/utils/errorHandler.ts`

**目标**：统一 8 处不一致的错误处理逻辑。

- 新建 `src/utils/errorHandler.ts`
  - 导出 `handleApiError(error: unknown, fallbackMessage: string): string`
  - 处理 `error.response?.data?.message`、`error.message`、字符串 error 等多种情况
- 在所有组件的 catch 块中使用 `ElMessage.error(handleApiError(error, 'xxx'))` 替换现有逻辑

**涉及文件**：
- `src/utils/errorHandler.ts`（新建）
- 所有包含 try-catch 的 `.vue` 文件（逐个修改）

**验证**：模拟 API 错误，确认各组件显示一致的错误消息

---

## Phase 2: 巨型组件拆分

Phase 2 步骤有依赖关系，需按顺序执行。

### Step 6: 拆分 `Documents.vue`（~500行 → ~100行容器 + 4个子组件）

**前置依赖**：Step 3（useAuth）、Step 4（useAsyncData）

- 提取 `useDocumentLogic.ts` composable（`src/composables/useDocumentLogic.ts`）
  - 封装：个人文献搜索/分页、学生文献搜索/分页（仅导师）、上传/下载/删除/编辑 API 调用
  - 返回所有响应式状态和方法
- 拆分 UI 为子组件（放入 `src/components/documents/`）：
  - `PersonalDocumentTable.vue` — 个人文献表格 + 搜索 + 分页
  - `StudentDocumentTable.vue` — 学生文献表格（`v-if="isMentor"`）
  - `DocumentUploadDialog.vue` — 上传对话框
  - `DocumentEditDialog.vue` — 编辑元数据对话框
- `Documents.vue` 保留为容器组件，仅组合上述子组件，传递 props/events

**涉及文件**：
- `src/composables/useDocumentLogic.ts`（新建）
- `src/components/documents/PersonalDocumentTable.vue`（新建）
- `src/components/documents/StudentDocumentTable.vue`（新建）
- `src/components/documents/DocumentUploadDialog.vue`（新建）
- `src/components/documents/DocumentEditDialog.vue`（新建）
- `src/views/home/document/Documents.vue`（重写为容器）

**验证**：逐功能测试 — 搜索、上传、下载、编辑、删除、分页、学生文献管理

---

### Step 7: 拆分 `DocSearchManage.vue`（~400行）

**前置依赖**：Step 4（useAsyncData）、Step 5（errorHandler）

- 提取 `useDocSearchManageLogic.ts` composable
  - 封装：列表加载、详情抽屉状态、结果编辑、PDF 导出、状态管理
- 拆分 UI：
  - `DocSearchTable.vue` — 主列表
  - `DocSearchDetailDrawer.vue` — 详情抽屉
  - `DocSearchEditForm.vue` — 结果编辑表单
- 容器组件精简为组合逻辑

**涉及文件**：
- `src/composables/useDocSearchManageLogic.ts`（新建）
- `src/components/docSearchManage/DocSearchTable.vue`（新建）
- `src/components/docSearchManage/DocSearchDetailDrawer.vue`（新建）
- `src/components/docSearchManage/DocSearchEditForm.vue`（新建）
- `src/views/home/docSearchManage/DocSearchManage.vue`（重写）

**验证**：测试列表加载、详情查看、编辑保存、PDF 导出、状态切换

---

### Step 8: 拆分 `UserManage.vue`（~300行）

**前置依赖**：Step 3（useAuth）

- 提取 `useUserManageLogic.ts` composable
  - 封装：用户列表加载、搜索过滤、CRUD 操作
- 拆分 UI：
  - `UserTable.vue` — 通用用户表格（通过 prop `role` 区分 ADMIN/MENTOR/STUDENT）
  - `UserEditDialog.vue` — 编辑对话框
  - `UserProfileDrawer.vue` — 用户详情抽屉
- 容器中使用 `v-for` 渲染不同角色的表格，消除 3 份重复的表格模板

**涉及文件**：
- `src/composables/useUserManageLogic.ts`（新建）
- `src/components/userManage/UserTable.vue`（新建）
- `src/components/userManage/UserEditDialog.vue`（新建）
- `src/components/userManage/UserProfileDrawer.vue`（新建）
- `src/views/home/userManage/UserManage.vue`（重写）

**验证**：测试三个角色表格的搜索、分页、CRUD 操作

---

## Phase 3: 类型安全与架构完善

### Step 9: 建立 Pinia Auth Store

**前置依赖**：Step 2（AuthService）、Step 3（useAuth）

- 删除无用的 `src/stores/counter.ts`
- 新建 `src/stores/authStore.ts`
  - 使用 Setup Store 语法（`defineStore` + composition API）
  - 内部使用 `AuthService` 进行持久化
  - 暴露 `user`、`token`、`isAuthenticated`、`isAdmin`、`isMentor`、`login()`、`logout()`
- **修改** `src/composables/useAuth.ts` — 内部改为使用 `useAuthStore()`，对外接口不变，确保平滑迁移
- **修改** `src/views/LoginView.vue` — 登录成功后调用 `authStore.login()` 替代直接 `sessionStorage.setItem()`

**涉及文件**：
- `src/stores/authStore.ts`（新建）
- `src/stores/counter.ts`（删除）
- `src/composables/useAuth.ts`（修改内部实现）
- `src/views/LoginView.vue`（修改）

**验证**：完整走一遍登录→访问页面→登出流程，确认状态同步

---

### Step 10: 类型安全补齐

**目标**：消除 20+ 处 `any` 类型，补齐 API 响应 DTO。

- **修改** `src/api/paper.ts` — 将 `updatePaperMetadata(id, data: any)` 的 `data` 参数改为 `UpdatePaperMetadataDTO`
- **修改** `src/api/citationRequest.ts` — 将 `getRequestDetail` 的泛型从 `any` 改为具体类型
- **修改** `src/api/user.ts` — 补齐所有 API 函数的返回类型
- 新建 `src/types/paper.ts` — 定义 `Paper`、`PaperSearchResult`、`UpdatePaperMetadataDTO`
- 新建 `src/types/api.ts` — 定义 `ApiResponse<T>` 通用响应包装类型
- **修改** `src/types/user.ts` — 补充完整的 `User` 类型（含 `userId`、`userName`、`role`、`mentorId` 等所有字段）
- 在各组件中为 API 调用结果添加类型注解

**涉及文件**：
- `src/types/paper.ts`（新建）
- `src/types/api.ts`（新建）
- `src/types/user.ts`（修改）
- `src/api/paper.ts`（修改）
- `src/api/citationRequest.ts`（修改）
- `src/api/user.ts`（修改）
- 所有 `.vue` 文件中使用 API 的地方（修改 — 添加类型注解）

**验证**：`npx vue-tsc --noEmit` 零错误通过

---

### Step 11: 路由守卫增强

**前置依赖**：Step 9（authStore）

- **修改** `src/router/index.ts` — 为需要权限的路由添加 `meta.requiredRoles`
  - `/home/users` → `['ADMIN', 'MENTOR']`
  - `/home/searchManage` → `['ADMIN', 'MENTOR']`
  - `/home/admindocuments` → `['ADMIN']`（如果有此路由）
- **重写** `src/router/guard.ts` — 使用 `authStore` 替代直接 `sessionStorage` 访问
  - 移除冗余的双重检查（token + userInfo 二选一即可）
  - 添加基于 `meta.requiredRoles` 的角色校验
  - 无权限时重定向到 `/home` 并提示

**涉及文件**：
- `src/router/index.ts`（修改）
- `src/router/guard.ts`（重写）

**验证**：
1. 未登录访问 `/home/documents` → 重定向到 `/`
2. 学生角色访问 `/home/users` → 重定向到 `/home` + 错误提示
3. 已登录访问 `/` → 重定向到 `/home`

---

### Step 12: 提取 `usePagination` Composable

**目标**：消除 Documents.vue 中两套重复的分页逻辑。

- 新建 `src/composables/usePagination.ts`
  - 接受 `items: Ref<T[]>` 和 `pageSize: number`
  - 返回 `{ currentPage, pagedItems, total, resetPage }`
- **修改** `Documents.vue`（或其拆分后的 composable）— 使用 `usePagination`
- **修改** `DocSearchManage.vue` — 使用 `usePagination`
- **修改** `UserManage.vue` — 使用 `usePagination`

---

### Step 13: 搜索防抖

**目标**：防止用户快速点击搜索按钮造成并发请求竞态。

- 在 `useAsyncData` composable 中内置防抖支持（可选参数 `debounceMs`）
- 或在各搜索组件中使用 `lodash.debounce` / 自定义 `useDebounce` composable
- 优先在 `DocSearch.vue`、`Documents.vue`、`UserManage.vue` 的搜索功能中应用

---

## 验证（全局）

1. `npx eslint .` 零错误
2. `npx vue-tsc --noEmit` 零类型错误
3. `npm run dev` 正常启动
4. 手工回归测试：登录 → 概览 → 文献管理（CRUD+搜索+上传下载）→ 用户管理 → 查收查引 → 退出登录
5. 检查 `sessionStorage` 直接调用是否已全部替换（grep `sessionStorage` 应只在 `AuthService.ts` 中出现）

---

## 决策记录

- **AuthService vs 直接用 Pinia**：选择两步走 — 先用 AuthService 封装存储层（与框架无关），再用 Pinia store 封装响应式状态。这样即使未来换存储机制，只需改 AuthService
- **Composable vs Mixin**：全部使用 Vue 3 Composition API 的 composable 模式，不使用 Options API 的 mixin
- **子组件放置位置**：业务相关子组件放 `src/components/<feature>/`，通用组件放 `src/components/` 根目录
- **不修改后端 API 契约**：本次重构仅限前端，不涉及后端接口变更
- **不做 E2E 测试**：当前范围仅代码重构，不包含测试框架搭建

---

## 进一步考虑

1. **格式化工具**：建议在 Phase 1 前先配置 Prettier，避免重构中因格式化差异产生大量 diff
2. **Git 分支策略**：建议每个 Phase 建一个分支，Phase 1 合并后再开始 Phase 2，降低风险
3. **i18n 国际化**：当前中文硬编码消息提取到 `constants/messages.ts` 后，未来可平滑迁移到 vue-i18n

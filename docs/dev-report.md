# Inn Admin 开发流程报告

> 项目：通用后台管理系统  
> 技术栈：Vue 3 + TypeScript + Element Plus + ECharts + Pinia  
> 工程化：Vite + pnpm + ESLint + Prettier + SCSS  
> Mock：Mock.js + vite-plugin-mock

---

## 阶段 1：工程化配置（feature/basic-scaffold）

### 目标
搭建项目基础工程化环境，包括依赖管理、代码规范、样式预处理器、Mock 插件等。

### 完成工作

- [x] **依赖安装**：Vue 3、Vue Router 4、Pinia、Element Plus、ECharts + vue-echarts、Axios、Mock.js、vite-plugin-mock、Sass、ESLint、Prettier
- [x] **Vite 配置**：`@` 路径别名、Mock 服务插件（自动扫描 `mock/` 目录）
- [x] **ESLint + Prettier**：TypeScript + Vue 规则、保存自动格式化
- [x] **SCSS 体系**：全局样式重置、颜色/布局变量定义
- [x] **Element Plus**：全局注册 + 图标库全量注册
- [x] **Axios 封装**：`request.ts` 基础实例（baseURL / Token 拦截器）

### 关键决策

| 选项 | 选择 | 原因 |
|------|------|------|
| 包管理器 | pnpm | 磁盘效率高，依赖隔离好 |
| CSS 方案 | SCSS | 变量/嵌套/mixin 支持成熟 |
| Mock 方案 | vite-plugin-mock | 开发时拦截请求，构建时自动移除 |
| 代码规范 | ESLint + Prettier | 静态检查与格式化分离，职责清晰 |

### Git 提交

```
5799e3b fix: 修正 vue-router 版本依赖并添加 pnpm 包管理器标识
03afd36 chore: 项目初始化与基础配置
```

---

## 阶段 2：路由与布局架构（feature/router-layout）

### 目标
实现后台管理系统的标准 Layout 结构，配置完整路由体系与登录鉴权。

### 完成工作

- [x] **Layout 主布局**：Sidebar（侧边栏）+ Header（顶栏）+ AppMain（内容区）三栏结构
- [x] **Sidebar 组件**：基于路由配置递归渲染菜单、支持折叠/展开、当前路由高亮、Element Plus 图标动态渲染
- [x] **Header 组件**：侧边栏折叠按钮、面包屑导航、全屏切换、用户下拉菜单（个人设置/退出）
- [x] **AppMain 组件**：`<keep-alive>` 缓存 + 路由过渡动画
- [x] **Vue Router 配置**：嵌套路由（Layout → 子页面）、命名路由、路由懒加载
- [x] **路由守卫**：登录鉴权（`beforeEach` + localStorage Token 检测）
- [x] **登录页面**：表单验证 + Axios 调用 Mock 接口
- [x] **404 页面**：通配路由 `/:pathMatch(.*)*` 捕获

### 关键设计

| 模块 | 设计要点 |
|------|----------|
| **路由驱动菜单** | 导出 `menuRoutes` 数组，Sidebar 直接引用，新增路由自动出现在菜单中 |
| **动态图标渲染** | `<component :is>` + Element Plus 全局注册，路由 `meta.icon` 存字符串即可 |
| **SCSS 变量注入** | `additionalData` 自动注入 `variables.scss`，排除变量文件自身循环引用 |
| **变量导出给 JS** | `variables.module.scss` 通过 `:export` 将 SCSS 变量暴露给 JS 使用 |
| **路由 Meta 扩展** | `declare module 'vue-router'` 声明合并，给 `RouteMeta` 增加 `title`/`icon`/`hidden` 类型 |

### Git 提交

```
1ca0a1e feat: 完成路由与布局架构
```

---

## 阶段 3：Mock API 数据层（feature/mock-api）

### 目标
为所有功能模块编写完整的 Mock 接口，增强 Axios 封装，使前端开发不依赖后端。

### 完成工作

- [x] **Mock 工具函数**：`mock/utils.ts` 提供 `success` / `successPage` / `fail` / `delay` / `mockList` 等通用工具
- [x] **用户管理 Mock**：7 个接口（登录、用户信息、列表搜索分页、创建、更新、删除、批量删除）
- [x] **仪表盘 Mock**：4 个接口（KPI 指标、周趋势、品类分布、最近订单）
- [x] **订单管理 Mock**：5 个接口（列表、详情、状态更新、删除、状态统计）
- [x] **文件管理 Mock**：5 个接口（列表、分类统计、上传、删除、批量删除）
- [x] **系统设置 Mock**：5 个接口（系统设置、设置保存、个人信息、更新信息、修改密码）
- [x] **Axios 封装增强**：`ApiResponse<T>` / `PaginatedData<T>` 统一类型、HTTP 状态码错误处理（401 跳登录、403/404/500 分别提示）、请求超时处理、网络断开处理

### 架构模式

```
组件调用 → request.get/post → Axios 实例
                                  ↓
                        vite-plugin-mock 拦截
                                  ↓
                        mock/*.ts 处理请求 → 返回模拟数据
                                  ↓
                        Axios 响应拦截器 → 错误提示 / 返回 data
```

### 关键设计

| 设计 | 说明 |
|------|------|
| **内存数据库** | 用 `let` 数组（如 `userDb`）维护数据，CRUD 操作实时生效，页面刷新后重置 |
| **模拟延迟** | `delay(300)` 模拟网络延迟，使 loading 状态可见 |
| **双层状态码** | HTTP 状态码处理网络层错误，业务状态码 `res.code` 处理业务层错误 |
| **Mock.js 集成** | 使用 `@id` / `@cname` / `@email` 等占位符生成逼真的模拟数据 |

### Git 提交

```
938bc3f feat: 完善 Mock API 数据层与 Axios 封装
```

---

## 阶段 4：仪表盘 ECharts 可视化（feature/dashboard）

### 目标
实现核心可视化看板，展示 ECharts 多图表混合布局能力，支持 KPI 指标卡 + 折线图 + 饼图 + 柱状图 + 雷达图。

### 完成工作

- [x] **`useECharts` Composable**：封装 ECharts 实例生命周期（init / setOption / resize / dispose），响应式驱动图表更新
- [x] **KpiCard 组件**：带图标/颜色/趋势指示的指标卡片，支持鼠标悬停动效
- [x] **ChartBox 组件**：通用图表容器（标题 + 卡片阴影 + 插槽扩展）
- [x] **折线图**：双 Y 轴展示用户 & 订单周趋势，带渐变面积效果
- [x] **饼图**：品类分布环形图，带圆角/描边/交互高亮
- [x] **柱状图**：周收入趋势，渐变填充 + 圆角柱体
- [x] **雷达图**：品类占比多维分析（占比分析）
- [x] **最近订单表格**：Element Plus el-table 展示最新 10 条订单

### 技术要点

| 要点 | 说明 |
|------|------|
| **Composable 模式** | `useECharts(optionRef)` 将 ECharts 生命周期封装为可复用逻辑，不依赖 vue-echarts 库 |
| **响应式驱动** | `watch(optionRef, updateChart)` 监听 option 变化自动刷新图表 |
| **自适应** | `window.addEventListener('resize', handleResize)` 窗口变化时调用 `chart.resize()` |
| **渐变填充** | `echarts.graphic.LinearGradient` 实现柱状图/面积图渐变 |
| **并行请求** | `Promise.all` 同时请求 4 个接口，减少加载时间 |
| **Grid 布局** | CSS Grid `grid-template-columns: 1fr 1fr` 实现双栏图表布局 |

### 学习重点

1. **[useECharts.ts](file:///c:/Users/%E6%85%95%E9%9D%92/Desktop/Temporary%20storage/my-project/Inn-admin/src/composables/useECharts.ts)** — Vue 3 Composable 的标准写法：在 `onMounted` 初始化、`onUnmounted` 清理、组合式 API 管理生命周期
2. **ECharts Option 配置** — `tooltip` / `legend` / `grid` / `xAxis` / `yAxis` / `series` 六个核心字段的意义
3. **双 Y 轴** — 折线图配置了两个 `yAxis`，第二个用 `yAxisIndex: 1` 绑定，解决用户和订单数量级不同的问题
4. **环形饼图** — `radius: ['40%', '65%']` 实现空心环形效果

### Git 提交

```
eb80a88 docs: 添加开发流程报告 docs/dev-report.md
```

---

## 阶段 5：用户管理 CRUD（feature/user-mgmt）

### 目标
实现完整的用户管理模块，包含搜索筛选、表格展示、新增/编辑对话框、单条/批量删除、分页。

### 完成工作

- [x] **`src/types/user.ts`**：User / UserQuery / UserForm 类型定义
- [x] **搜索表单**：关键词搜索（用户名/昵称/邮箱）+ 状态筛选 + 重置
- [x] **数据表格**：分页列表、多选、角色 Tag 标签、状态 Tag 标签、操作列（编辑/删除）
- [x] **新增对话框**：表单验证（必填/邮箱格式/手机号格式/密码长度）
- [x] **编辑对话框**：回填已有数据，复用新增对话框的表单 + 验证规则
- [x] **单条删除**：ElMessageBox 确认弹窗后删除
- [x] **批量删除**：选中多条后统一删除
- [x] **分页组件**：页数切换 + 每页条数切换

### 关键设计

| 设计 | 说明 |
|------|------|
| **`reactive` 查询参数** | `query` 用 `reactive` 而非 `ref`，多字段对象更自然 |
| **表单复用** | 新增和编辑共享同一个 Dialog + Form，通过 `isEdit` 区分 |
| **`Object.assign` 重置** | `Object.assign(form, defaultForm)` 保持响应性 |
| **`finally` 保证** | `try ... finally` 确保 loading 状态一定被关闭 |
| **操作后刷新** | 增/删/改成功后自动调用 `fetchUsers()` |

### Git 提交

```
```

---

## 项目 Git 分支结构

```
main（生产分支）
  └── dev（开发主分支）
        ├── feature/basic-scaffold ✅
        ├── feature/router-layout ✅
        ├── feature/mock-api ✅
        ├── feature/dashboard ✅
        ├── feature/user-mgmt ✅
        ├── feature/order-mgmt 📋
        ├── feature/file-mgmt 📋
        └── feature/settings 📋
```

### 分支管理规范

| 分支类型 | 命名规则 | 说明 |
|----------|----------|------|
| 生产分支 | `main` | 保护分支，仅从 dev 合并 |
| 开发分支 | `dev` | 保护分支，功能分支完成后合并 |
| 功能分支 | `feature/*` | 从 dev 拉出，完成后 PR 到 dev |
| 修复分支 | `hotfix/*` | 紧急修复时从 main 拉出 |

---

*报告更新于：2026-07-20*

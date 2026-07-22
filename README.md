# Inn Admin

基于 Vue 3 + TypeScript + Element Plus 的通用后台管理系统。

## 技术栈

- **前端框架**：Vue 3.5 + TypeScript 6
- **构建工具**：Vite 8
- **UI 组件库**：Element Plus 2.14
- **状态管理**：Pinia 3
- **路由**：Vue Router 4
- **HTTP 请求**：Axios
- **数据可视化**：ECharts 6
- **Mock 数据**：Mock.js + vite-plugin-mock
- **样式**：SCSS
- **代码规范**：ESLint + Prettier

## 功能模块

- **仪表盘**：KPI 指标卡 + 折线图/饼图/柱状图/雷达图多图表可视化
- **用户管理**：完整 CRUD、搜索筛选、批量删除、分页
- **订单管理**：状态统计卡片、订单详情、状态流转更新
- **文件管理**：文件上传（拖拽）、预览、批量删除
- **系统设置**：系统配置、个人信息、修改密码（Tab 布局）

## 快速开始

```bash
# 安装依赖
pnpm install

# 启动开发服务器
pnpm dev

# 构建生产版本
pnpm build

# 代码格式化
pnpm format
```

## 项目结构

```
src/
├── api/                # 接口定义
├── assets/             # 静态资源
├── components/         # 公共组件
├── composables/        # 组合式函数（useECharts 等）
├── layout/             # 布局组件（Sidebar/Header/AppMain）
├── mock/               # Mock 数据
├── router/             # 路由配置
├── stores/             # Pinia 状态管理
├── styles/             # 全局样式
├── types/              # TypeScript 类型定义
├── utils/              # 工具函数（request 封装等）
└── views/              # 页面视图
    ├── dashboard/      # 仪表盘
    ├── user/           # 用户管理
    ├── order/          # 订单管理
    ├── file/           # 文件管理
    └── settings/       # 系统设置
```

## 特性

- 类型驱动开发：完整的 TypeScript 类型定义
- Composable 模式：封装可复用的逻辑（如 ECharts 生命周期管理）
- 统一的请求封装：Axios 拦截器处理 Token、错误提示、响应解包
- 响应式布局：侧边栏折叠、移动端适配
- 路由守卫：登录鉴权、页面标题
- Mock 方案：开发环境无需后端即可运行

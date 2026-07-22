import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

// Layout
import Layout from '@/layout/index.vue'

// Route meta type
declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    icon?: string
    hidden?: boolean
  }
}

export const menuRoutes: RouteRecordRaw[] = [
  {
    path: '/dashboard',
    component: Layout,
    redirect: '/dashboard/index',
    meta: { title: '仪表盘', icon: 'DataBoard' },
    children: [
      {
        path: 'index',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/index.vue'),
        meta: { title: '数据看板' },
      },
    ],
  },
  {
    path: '/user',
    component: Layout,
    redirect: '/user/index',
    meta: { title: '用户管理', icon: 'User' },
    children: [
      {
        path: 'index',
        name: 'User',
        component: () => import('@/views/user/index.vue'),
        meta: { title: '用户列表' },
      },
    ],
  },
  {
    path: '/order',
    component: Layout,
    redirect: '/order/index',
    meta: { title: '订单管理', icon: 'ShoppingCart' },
    children: [
      {
        path: 'index',
        name: 'Order',
        component: () => import('@/views/order/index.vue'),
        meta: { title: '订单列表' },
      },
    ],
  },
  {
    path: '/file',
    component: Layout,
    redirect: '/file/index',
    meta: { title: '文件管理', icon: 'FolderOpened' },
    children: [
      {
        path: 'index',
        name: 'File',
        component: () => import('@/views/file/index.vue'),
        meta: { title: '文件列表' },
      },
    ],
  },
  {
    path: '/settings',
    component: Layout,
    redirect: '/settings/index',
    meta: { title: '系统设置', icon: 'Setting' },
    children: [
      {
        path: 'index',
        name: 'Settings',
        component: () => import('@/views/settings/index.vue'),
        meta: { title: '系统配置' },
      },
    ],
  },
]

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/dashboard/index',
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
    meta: { title: '登录', hidden: true },
  },
  ...menuRoutes,
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/error/NotFound.vue'),
    meta: { title: '404', hidden: true },
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

// Navigation guard
router.beforeEach((to, _from, next) => {
  const token = localStorage.getItem('token')

  if (to.path !== '/login' && !token) {
    next('/login')
  } else if (to.path === '/login' && token) {
    next('/')
  } else {
    next()
  }
})

export default router

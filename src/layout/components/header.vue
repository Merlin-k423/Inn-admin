<template>
  <header class="header">
    <!-- Toggle Sidebar -->
    <div class="header-left">
      <el-icon class="header-collapse-btn" @click="toggleSidebar">
        <Fold v-if="sidebarOpen" />
        <Expand v-else />
      </el-icon>
      <!-- Breadcrumb -->
      <el-breadcrumb separator="/">
        <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
        <el-breadcrumb-item v-if="route.meta?.title">
          {{ route.meta.title }}
        </el-breadcrumb-item>
      </el-breadcrumb>
    </div>

    <!-- Right Actions -->
    <div class="header-right">
      <el-tooltip content="全屏" placement="bottom">
        <el-icon class="header-action" @click="toggleFullscreen">
          <FullScreen />
        </el-icon>
      </el-tooltip>

      <el-dropdown trigger="click" @command="handleCommand">
        <span class="header-user">
          <el-avatar :size="28" icon="UserFilled" />
          <span class="header-username">admin</span>
          <el-icon><ArrowDown /></el-icon>
        </span>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="profile">个人设置</el-dropdown-item>
            <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useLayoutStore } from '@/stores/layout'

const route = useRoute()
const router = useRouter()
const layoutStore = useLayoutStore()
const sidebarOpen = computed(() => layoutStore.sidebarOpen)

function toggleSidebar() {
  layoutStore.toggleSidebar()
}

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen()
  } else {
    document.exitFullscreen()
  }
}

function handleCommand(command: string) {
  if (command === 'logout') {
    localStorage.removeItem('token')
    router.push('/login')
  }
}
</script>

<style scoped lang="scss">
.header {
  height: $header-height;
  background: $header-bg;
  border-bottom: 1px solid #e8e8e8;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  flex-shrink: 0;

  &-left {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  &-collapse-btn {
    font-size: 20px;
    cursor: pointer;
    color: #666;

    &:hover {
      color: $primary-color;
    }
  }

  &-right {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  &-action {
    font-size: 18px;
    cursor: pointer;
    color: #666;

    &:hover {
      color: $primary-color;
    }
  }

  &-user {
    display: flex;
    align-items: center;
    gap: 6px;
    cursor: pointer;
  }

  &-username {
    font-size: 14px;
    color: #333;
  }
}
</style>

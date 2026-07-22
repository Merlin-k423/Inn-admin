<template>
  <div class="sidebar">
    <!-- Logo -->
    <div class="sidebar-logo">
      <el-icon :size="24" color="#409eff">
        <Monitor />
      </el-icon>
      <span v-show="sidebarOpen" class="sidebar-logo-text">Inn Admin</span>
    </div>

    <!-- Menu -->
    <el-scrollbar class="sidebar-menu">
      <el-menu
        :default-active="route.path"
        :collapse="!sidebarOpen"
        :background-color="variables['sidebar-bg']"
        :text-color="variables['sidebar-text']"
        :active-text-color="variables['sidebar-active-text']"
        :collapse-transition="false"
        router
      >
        <template v-for="item in menuRoutes" :key="item.path">
          <!-- Single menu item (no children) -->
          <el-menu-item v-if="!item.children?.length" :index="item.path">
            <el-icon>
              <component :is="item.meta?.icon || 'Menu'" />
            </el-icon>
            <template #title>{{ item.meta?.title }}</template>
          </el-menu-item>

          <!-- Has children -->
          <el-sub-menu v-else :index="item.path">
            <template #title>
              <el-icon>
                <component :is="item.meta?.icon || 'FolderOpened'" />
              </el-icon>
              <span>{{ item.meta?.title }}</span>
            </template>

            <el-menu-item
              v-for="(child, idx) in item.children"
              :key="`${item.path}-${idx}`"
              :index="resolvePath(item.path, child.path)"
            >
              <el-icon>
                <component :is="child.meta?.icon || 'Document'" />
              </el-icon>
              <template #title>{{ child.meta?.title }}</template>
            </el-menu-item>
          </el-sub-menu>
        </template>
      </el-menu>
    </el-scrollbar>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useLayoutStore } from '@/stores/layout'
import { menuRoutes } from '@/router'
import variables from '@/styles/variables.module.scss'

function resolvePath(parent: string, child: string) {
  if (child.startsWith('/')) return child
  if (child === '') return parent
  return `${parent}/${child}`
}

const route = useRoute()
const layoutStore = useLayoutStore()
const sidebarOpen = computed(() => layoutStore.sidebarOpen)
</script>

<style scoped lang="scss">
.sidebar {
  width: $sidebar-width;
  height: 100vh;
  background-color: $sidebar-bg;
  overflow: hidden;
  flex-shrink: 0;
  transition: width 0.3s;

  .sidebar-collapsed & {
    width: $sidebar-collapsed-width;
  }
}

.sidebar-logo {
  height: $header-height;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 0 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);

  &-text {
    color: #fff;
    font-size: 16px;
    font-weight: 600;
    white-space: nowrap;
    overflow: hidden;
  }
}

.sidebar-menu {
  height: calc(100vh - $header-height);

  .el-menu {
    border-right: none;
  }
}
</style>

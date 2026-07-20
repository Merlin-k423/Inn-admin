<template>
  <div class="app-wrapper" :class="{ 'sidebar-collapsed': !sidebarOpen }">
    <!-- Sidebar -->
    <Sidebar />

    <!-- Main Container -->
    <div class="main-container">
      <!-- Header -->
      <Header />

      <!-- Content -->
      <AppMain />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useLayoutStore } from '@/stores/layout'
import Sidebar from './components/Sidebar.vue'
import Header from './components/Header.vue'
import AppMain from './components/AppMain.vue'

const layoutStore = useLayoutStore()
const sidebarOpen = computed(() => layoutStore.sidebarOpen)
</script>

<style scoped lang="scss">
.app-wrapper {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

.main-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  transition: margin-left 0.3s;
}
</style>

<template>
  <div class="chart-box">
    <div v-if="title" class="chart-box-header">
      <span class="chart-box-title">{{ title }}</span>
      <slot name="extra" />
    </div>
    <div class="chart-box-body" :style="{ height }">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  title?: string
  height?: string
}>()
</script>

<style scoped lang="scss">
.chart-box {
  background: #fff;
  border-radius: $border-radius;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);

  &-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 20px 0;
  }

  &-title {
    font-size: 16px;
    font-weight: 600;
    color: #333;
  }

  &-body {
    padding: 16px 20px 20px;
  }
}
</style>

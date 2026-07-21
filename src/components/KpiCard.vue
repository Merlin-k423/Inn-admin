<template>
  <div class="kpi-card" :style="{ borderLeftColor: color }">
    <div class="kpi-card-icon">
      <el-icon :size="28" :color="color">
        <component :is="icon" />
      </el-icon>
    </div>
    <div class="kpi-card-info">
      <span class="kpi-card-label">{{ label }}</span>
      <span class="kpi-card-value">{{ formattedValue }}</span>
    </div>
    <div v-if="trend" class="kpi-card-trend" :class="{ up: trend > 0, down: trend < 0 }">
      <el-icon>
        <Top v-if="trend > 0" />
        <Bottom v-else />
      </el-icon>
      <span>{{ Math.abs(trend) }}%</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  label: string
  value: number
  icon: string
  color?: string
  prefix?: string
  trend?: number // positive = up, negative = down
}>()

const formattedValue = computed(() => {
  const v = props.value
  if (v >= 10000) {
    return (v / 10000).toFixed(1) + 'w'
  }
  return v.toLocaleString()
})
</script>

<style scoped lang="scss">
.kpi-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: #fff;
  border-radius: $border-radius;
  border-left: 4px solid $primary-color;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
  transition: transform 0.2s, box-shadow 0.2s;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }

  &-icon {
    flex-shrink: 0;
    width: 56px;
    height: 56px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #f0f5ff;
    border-radius: 12px;
  }

  &-info {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  &-label {
    font-size: 14px;
    color: #999;
  }

  &-value {
    font-size: 24px;
    font-weight: 700;
    color: #333;
    line-height: 1.2;
  }

  &-trend {
    display: flex;
    align-items: center;
    gap: 2px;
    font-size: 13px;
    padding: 2px 8px;
    border-radius: 4px;
    align-self: center;

    &.up {
      color: #52c41a;
      background: #f6ffed;
    }

    &.down {
      color: #ff4d4f;
      background: #fff2f0;
    }
  }
}
</style>

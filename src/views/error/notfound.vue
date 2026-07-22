<template>
  <div class="not-found">
    <h1 class="not-found-code">404</h1>
    <p class="not-found-desc">页面不存在</p>
    <el-button type="primary" @click="router.push('/')">返回首页</el-button>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()
</script>

<style scoped lang="scss">
.not-found {
  height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;

  &-code {
    font-size: 120px;
    color: $primary-color;
    margin: 0;
    line-height: 1;
  }

  &-desc {
    color: #999;
    font-size: 18px;
  }
}
</style>

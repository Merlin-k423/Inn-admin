<template>
  <div class="dashboard">
    <!-- KPI Cards -->
    <section class="dashboard-kpi">
      <KpiCard
        label="用户总数"
        :value="kpiData.totalUsers"
        icon="User"
        color="#409eff"
        :trend="12.5"
      />
      <KpiCard
        label="订单总量"
        :value="kpiData.totalOrders"
        icon="ShoppingCart"
        color="#67c23a"
        :trend="8.3"
      />
      <KpiCard
        label="总收入"
        :value="kpiData.totalRevenue"
        icon="Coin"
        color="#e6a23c"
        :trend="-2.1"
      />
      <KpiCard
        label="文件总数"
        :value="kpiData.totalFiles"
        icon="FolderOpened"
        color="#909399"
        :trend="5.7"
      />
    </section>

    <!-- Charts Row 1: Line Chart + Bar Chart -->
    <section class="dashboard-charts-row">
      <ChartBox title="周趋势（用户 & 订单）" height="360px">
        <div ref="lineChartRef" class="chart-container" />
      </ChartBox>
      <ChartBox title="品类分布" height="360px">
        <div ref="pieChartRef" class="chart-container" />
      </ChartBox>
    </section>

    <!-- Charts Row 2: Bar Chart -->
    <section class="dashboard-charts-row">
      <ChartBox title="周收入趋势" height="360px">
        <div ref="barChartRef" class="chart-container" />
      </ChartBox>
      <ChartBox title="占比分析" height="360px">
        <div ref="radarChartRef" class="chart-container" />
      </ChartBox>
    </section>

    <!-- Recent Orders Table -->
    <ChartBox title="最近订单">
      <el-table :data="recentOrders" stripe style="width: 100%" v-loading="loading">
        <el-table-column prop="orderNo" label="订单号" min-width="180" />
        <el-table-column prop="customer" label="客户" min-width="120" />
        <el-table-column prop="amount" label="金额" min-width="120">
          <template #default="{ row }">
            ¥{{ row.amount.toLocaleString() }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" min-width="120">
          <template #default="{ row }">
            <el-tag :type="statusType(row.status)" size="small">
              {{ statusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" min-width="170" />
      </el-table>
    </ChartBox>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import request from '@/utils/request'
import KpiCard from '@/components/KpiCard.vue'
import ChartBox from '@/components/ChartBox.vue'
import { useECharts } from '@/composables/useECharts'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'

// ── Loading ──
const loading = ref(false)

// ── Data ──
const kpiData = ref({ totalUsers: 0, totalOrders: 0, totalRevenue: 0, totalFiles: 0 })
const recentOrders = ref<any[]>([])
const weeklyTrend = ref<any[]>([])
const categoryDist = ref<any[]>([])

async function fetchData() {
  loading.value = true
  try {
    const [kpiRes, trendRes, catRes, ordersRes] = await Promise.all([
      request.get('/dashboard/kpi'),
      request.get('/dashboard/weekly-trend'),
      request.get('/dashboard/category-distribution'),
      request.get('/dashboard/recent-orders'),
    ])
    kpiData.value = kpiRes.data
    weeklyTrend.value = trendRes.data
    categoryDist.value = catRes.data
    recentOrders.value = ordersRes.data
  } finally {
    loading.value = false
  }
}

// ── Line Chart (Weekly Trend: users + orders) ──
const lineOption = ref<EChartsOption>({})
const { chartRef: lineChartRef } = useECharts(lineOption)

function buildLineOption() {
  const dates = weeklyTrend.value.map((d: any) => d.date)
  lineOption.value = {
    tooltip: { trigger: 'axis' },
    legend: { data: ['用户', '订单'], bottom: 0 },
    grid: { left: 50, right: 20, bottom: 40, top: 20 },
    xAxis: { type: 'category', data: dates, boundaryGap: false },
    yAxis: [{ type: 'value', name: '用户' }, { type: 'value', name: '订单' }],
    series: [
      {
        name: '用户',
        type: 'line',
        smooth: true,
        data: weeklyTrend.value.map((d: any) => d.users),
        itemStyle: { color: '#409eff' },
        areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(64,158,255,0.3)' },
          { offset: 1, color: 'rgba(64,158,255,0.05)' },
        ])},
      },
      {
        name: '订单',
        type: 'line',
        smooth: true,
        yAxisIndex: 1,
        data: weeklyTrend.value.map((d: any) => d.orders),
        itemStyle: { color: '#67c23a' },
        areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(103,194,58,0.3)' },
          { offset: 1, color: 'rgba(103,194,58,0.05)' },
        ])},
      },
    ],
  }
}

// ── Pie Chart (Category Distribution) ──
const pieOption = ref<EChartsOption>({})
const { chartRef: pieChartRef } = useECharts(pieOption)

function buildPieOption() {
  const colors = ['#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#909399']
  pieOption.value = {
    tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
    legend: { bottom: 0 },
    series: [
      {
        type: 'pie',
        radius: ['40%', '65%'],
        center: ['50%', '45%'],
        avoidLabelOverlap: true,
        itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
        label: { show: false },
        emphasis: {
          label: { show: true, fontSize: 14, fontWeight: 'bold' },
        },
        data: categoryDist.value.map((d: any, i: number) => ({
          ...d,
          itemStyle: { color: colors[i % colors.length] },
        })),
      },
    ],
  }
}

// ── Bar Chart (Weekly Revenue) ──
const barOption = ref<EChartsOption>({})
const { chartRef: barChartRef } = useECharts(barOption)

function buildBarOption() {
  const dates = weeklyTrend.value.map((d: any) => d.date)
  barOption.value = {
    tooltip: { trigger: 'axis', valueFormatter: (v: any) => '¥' + v.toLocaleString() },
    grid: { left: 60, right: 20, bottom: 30, top: 20 },
    xAxis: { type: 'category', data: dates },
    yAxis: { type: 'value', name: '金额 (¥)' },
    series: [
      {
        type: 'bar',
        data: weeklyTrend.value.map((d: any) => d.revenue),
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#409eff' },
            { offset: 1, color: '#79bbff' },
          ]),
          borderRadius: [4, 4, 0, 0],
        },
      },
    ],
  }
}

// ── Radar Chart (Proportion Analysis) ──
const radarOption = ref<EChartsOption>({})
const { chartRef: radarChartRef } = useECharts(radarOption)

function buildRadarOption() {
  const categories = categoryDist.value.map((d: any) => d.name)
  const values = categoryDist.value.map((d: any) => d.value)
  radarOption.value = {
    tooltip: {},
    radar: {
      indicator: categories.map((name: string) => ({ name, max: Math.max(...values) * 1.2 })),
      radius: '65%',
    },
    series: [{
      type: 'radar',
      data: [{ value: values, name: '品类占比', areaStyle: { color: 'rgba(64,158,255,0.2)' } }],
      itemStyle: { color: '#409eff' },
      lineStyle: { color: '#409eff', width: 2 },
    }],
  }
}

// ── Helpers ──
function statusType(status: string) {
  const map: Record<string, string> = { pending: 'warning', processing: 'primary', completed: 'success', cancelled: 'info' }
  return map[status] || 'info'
}
function statusLabel(status: string) {
  const map: Record<string, string> = { pending: '待付款', processing: '处理中', completed: '已完成', cancelled: '已取消' }
  return map[status] || status
}

// ── Init ──
onMounted(async () => {
  await fetchData()
  buildLineOption()
  buildPieOption()
  buildBarOption()
  buildRadarOption()
})
</script>

<style scoped lang="scss">
.dashboard {
  display: flex;
  flex-direction: column;
  gap: 20px;

  &-kpi {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 20px;
  }

  &-charts-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
  }
}

.chart-container {
  width: 100%;
  height: 100%;
}
</style>

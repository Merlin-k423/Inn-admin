import { onMounted, onUnmounted, shallowRef, type Ref, watch } from 'vue'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'

/**
 * Composable for managing an ECharts instance.
 *
 * @param optionRef - A ref to the chart option (reactive, watched for changes)
 * @returns chartRef - A template ref to bind to the container element
 *
 * @example
 * ```ts
 * const option = ref<EChartsOption>({ ... })
 * const { chartRef } = useECharts(option)
 * ```
 * ```html
 * <div ref="chartRef" style="height: 300px" />
 * ```
 */
export function useECharts(optionRef: Ref<EChartsOption>) {
  const chartRef: Ref<HTMLDivElement | undefined> = shallowRef()
  let chart: echarts.ECharts | null = null

  function initChart() {
    if (!chartRef.value) return
    chart = echarts.init(chartRef.value)
    chart.setOption(optionRef.value)
  }

  function updateChart() {
    if (!chart) return
    chart.setOption(optionRef.value, { notMerge: false })
  }

  function disposeChart() {
    chart?.dispose()
    chart = null
  }

  function handleResize() {
    chart?.resize()
  }

  onMounted(() => {
    initChart()
    window.addEventListener('resize', handleResize)
  })

  onUnmounted(() => {
    window.removeEventListener('resize', handleResize)
    disposeChart()
  })

  // Watch option changes
  watch(optionRef, updateChart, { deep: false })

  return { chartRef }
}

<script setup>
import { ref, computed } from 'vue'
import * as echarts from 'echarts'
import BaseChart from './BaseChart.vue'
import { useWeather } from '@/composables/useWeather'
import { themeColors, tooltipStyle } from '@/lib/themeColors'

const { state, series, rangeLabel } = useWeather()
const chartRef = ref(null)

const option = computed(() => {
  const c = themeColors(state.theme)
  const s = series.value
  const axL = { color: c.text, fontSize: 10, fontFamily: 'JetBrains Mono' }
  const last = s.solar.length ? s.solar[s.solar.length - 1] : null
  return {
    tooltip: {
      ...tooltipStyle(c),
      trigger: 'axis',
      formatter: (p) => `${p[0].axisValue}<br><b style="color:${c.solar}">${p[0].data} W/m²</b>`,
    },
    grid: { left: 46, right: 14, top: 12, bottom: 26 },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: s.cats,
      axisLabel: { ...axL, hideOverlap: true },
      axisLine: { lineStyle: { color: c.grid } },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      scale: true,
      axisLabel: { ...axL, formatter: (v) => v.toFixed(0) },
      splitLine: { lineStyle: { color: c.split } },
      axisLine: { show: false },
    },
    dataZoom: [{ type: 'inside' }],
    series: [
      {
        type: 'line',
        data: s.solar,
        smooth: true,
        symbol: 'none',
        lineStyle: { width: 2.6, color: c.solar },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: c.solar + '33' },
            { offset: 1, color: c.solar + '00' },
          ]),
        },
        markLine: last == null
          ? undefined
          : {
              symbol: 'none',
              data: [{ yAxis: last }],
              lineStyle: { color: c.solar, type: 'dashed', width: 1 },
              label: { color: c.solar, fontFamily: 'JetBrains Mono', formatter: 'now', position: 'start' },
            },
      },
    ],
  }
})

function resetZoom() {
  chartRef.value?.getChart()?.dispatchAction({ type: 'dataZoom', start: 0, end: 100 })
}
defineExpose({ resetZoom })
</script>

<template>
  <div class="panel">
    <div class="head">
      <div>
        <div class="ptitle">SOLAR RADIATION</div>
        <div class="psub">Solar irradiance trend — {{ rangeLabel }}</div>
      </div>
    </div>
    <BaseChart ref="chartRef" :option="option" height="236px" />
  </div>
</template>

<style scoped>
.panel {
  flex: 1 1 360px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 20px;
  box-shadow: var(--shadow);
  padding: 20px;
}
.head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}
.ptitle {
  font-size: 13px;
  font-weight: 800;
  color: var(--text);
  letter-spacing: 0.02em;
}
.psub {
  font-size: 11.5px;
  color: var(--muted);
  font-weight: 600;
  margin-top: 2px;
}
</style>

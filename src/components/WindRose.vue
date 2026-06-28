<script setup>
/**
 * WindRose — polar bar of wind direction frequency over the last 7 days, stacked
 * into four speed buckets (0–2 / 2–5 / 5–10 / 10+ mph). Bucket colors come from
 * the theme's wind palette; calm readings are already excluded upstream.
 */
import { computed } from 'vue'
import BaseChart from './BaseChart.vue'
import { useWeather } from '@/composables/useWeather'
import { themeColors, tooltipStyle } from '@/lib/themeColors'

const { state, rose } = useWeather()
const NAMES = ['0–2 mph', '2–5 mph', '5–10 mph', '10+ mph']

const option = computed(() => {
  const c = themeColors(state.theme)
  const { rose: matrix, dirs } = rose.value
  return {
    tooltip: { ...tooltipStyle(c), trigger: 'item' },
    legend: {
      bottom: 0,
      itemWidth: 9,
      itemHeight: 9,
      textStyle: { color: c.text, fontSize: 10 },
      data: NAMES,
    },
    polar: { radius: ['8%', '72%'], center: ['50%', '46%'] },
    angleAxis: {
      type: 'category',
      data: dirs,
      startAngle: 90,
      axisLabel: { color: c.text, fontSize: 10, fontFamily: 'JetBrains Mono' },
      axisLine: { lineStyle: { color: c.grid } },
      axisTick: { show: false },
    },
    radiusAxis: {
      axisLabel: { show: false },
      splitLine: { lineStyle: { color: c.split } },
      axisLine: { show: false },
    },
    series: NAMES.map((nm, bi) => ({
      name: nm,
      type: 'bar',
      coordinateSystem: 'polar',
      stack: 'w',
      data: matrix.map((r) => r[bi]),
      itemStyle: { color: c.wind[bi] },
      roundCap: bi === 3,
    })),
  }
})
</script>

<template>
  <div class="panel rose">
    <div class="ptitle">WIND ROSE</div>
    <div class="psub">Direction frequency · banded by speed — last 7 days</div>
    <BaseChart :option="option" height="296px" />
  </div>
</template>

<style scoped>
.panel {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 20px;
  box-shadow: var(--shadow);
  padding: 20px;
}
.rose {
  flex: 1 1 300px;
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

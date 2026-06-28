<script setup>
/**
 * RainAccumulation — horizontal bars of the rolling rain totals from the latest
 * reading (hourly → yearly), with a left-to-right rain gradient and inch labels.
 */
import { computed } from 'vue'
import * as echarts from 'echarts'
import BaseChart from './BaseChart.vue'
import { useWeather } from '@/composables/useWeather'
import { themeColors, tooltipStyle } from '@/lib/themeColors'

const { state, rain } = useWeather()

const option = computed(() => {
  const c = themeColors(state.theme)
  const { cats, vals } = rain.value
  return {
    tooltip: {
      ...tooltipStyle(c),
      trigger: 'item',
      formatter: (p) => `${p.name}<br><b style="color:${c.rain}">${p.data}"</b>`,
    },
    grid: { left: 62, right: 36, top: 8, bottom: 8 },
    xAxis: {
      type: 'value',
      axisLabel: { show: false },
      splitLine: { lineStyle: { color: c.split } },
      axisLine: { show: false },
    },
    yAxis: {
      type: 'category',
      data: cats,
      axisLabel: { color: c.text, fontSize: 11, fontWeight: 600, fontFamily: 'Manrope' },
      axisLine: { show: false },
      axisTick: { show: false },
    },
    series: [
      {
        type: 'bar',
        data: vals,
        barWidth: '58%',
        itemStyle: {
          borderRadius: [0, 6, 6, 0],
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: c.rain + '99' },
            { offset: 1, color: c.rain },
          ]),
        },
        label: {
          show: true,
          position: 'right',
          formatter: '{c}"',
          color: c.text,
          fontFamily: 'JetBrains Mono',
          fontWeight: 600,
          fontSize: 12,
        },
      },
    ],
  }
})
</script>

<template>
  <div class="panel rain">
    <div class="ptitle">RAIN ACCUMULATION</div>
    <div class="psub">Rolling totals from this hour out to the year (in)</div>
    <BaseChart :option="option" height="262px" />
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
.rain {
  flex: 1 1 360px;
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

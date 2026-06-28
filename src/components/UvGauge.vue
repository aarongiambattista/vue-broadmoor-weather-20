<script setup>
/**
 * UvGauge — 0–12 segmented gauge for the current UV index. Arc colors mark the
 * exposure bands; the title shows the current band (UV · LOW etc.).
 */
import { computed } from 'vue'
import BaseChart from './BaseChart.vue'
import { useWeather } from '@/composables/useWeather'
import { themeColors } from '@/lib/themeColors'

const { state, current } = useWeather()

const option = computed(() => {
  const c = themeColors(state.theme)
  const uv = Number.isNaN(+current.value.uv) ? 0 : +current.value.uv
  return {
    series: [
      {
        type: 'gauge',
        min: 0,
        max: 12,
        startAngle: 210,
        endAngle: -30,
        radius: '94%',
        center: ['50%', '58%'],
        axisLine: {
          lineWidth: 12,
          lineStyle: {
            color: [
              [0.18, '#34c77b'],
              [0.42, '#f5b50a'],
              [0.58, '#ff9f43'],
              [0.83, '#ff5a5a'],
              [1, '#a45cff'],
            ],
          },
        },
        progress: { show: false },
        pointer: { width: 4, length: '62%', itemStyle: { color: c.text } },
        anchor: { show: true, size: 8, itemStyle: { color: c.text } },
        axisTick: { distance: -12, length: 4, lineStyle: { color: '#fff', width: 1 } },
        splitLine: { distance: -12, length: 12, lineStyle: { color: '#fff', width: 2 } },
        axisLabel: { distance: 14, color: c.text, fontSize: 9, fontFamily: 'JetBrains Mono' },
        detail: {
          valueAnimation: true,
          fontSize: 30,
          fontFamily: 'JetBrains Mono',
          fontWeight: 700,
          color: c.solar,
          offsetCenter: [0, '34%'],
          formatter: '{value}',
        },
        title: { offsetCenter: [0, '60%'], color: c.text, fontSize: 11, fontWeight: 700 },
        data: [{ value: uv, name: current.value.uvBand }],
      },
    ],
  }
})
</script>

<template>
  <div class="panel gauge">
    <div class="ptitle">UV &amp; SUN</div>
    <BaseChart :option="option" height="190px" />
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
.gauge {
  flex: 1 1 230px;
}
.ptitle {
  font-size: 13px;
  font-weight: 800;
  color: var(--text);
  letter-spacing: 0.02em;
}
</style>

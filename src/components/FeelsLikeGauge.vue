<script setup>
/**
 * FeelsLikeGauge — 70–120 gauge with the pointer at the feels-like temperature
 * and a subtitle showing the actual air temp. Zones run green → red.
 */
import { computed } from 'vue'
import BaseChart from './BaseChart.vue'
import { useWeather } from '@/composables/useWeather'
import { themeColors } from '@/lib/themeColors'

const { state, current } = useWeather()

const option = computed(() => {
  const c = themeColors(state.theme)
  const feels = Number.isNaN(+current.value.feels) ? 70 : +current.value.feels
  const air = current.value.temp
  return {
    series: [
      {
        type: 'gauge',
        min: 70,
        max: 120,
        startAngle: 210,
        endAngle: -30,
        radius: '94%',
        center: ['50%', '58%'],
        axisLine: {
          lineWidth: 12,
          lineStyle: {
            color: [
              [0.4, '#34c77b'],
              [0.6, '#f5b50a'],
              [0.8, '#ff9f43'],
              [1, '#ff5a5a'],
            ],
          },
        },
        pointer: { width: 4, length: '62%', itemStyle: { color: c.temp } },
        anchor: { show: true, size: 8, itemStyle: { color: c.temp } },
        axisTick: { show: false },
        splitLine: { distance: -12, length: 12, lineStyle: { color: '#fff', width: 2 } },
        axisLabel: { distance: 14, color: c.text, fontSize: 9, fontFamily: 'JetBrains Mono' },
        detail: {
          valueAnimation: true,
          fontSize: 30,
          fontFamily: 'JetBrains Mono',
          fontWeight: 700,
          color: c.temp,
          offsetCenter: [0, '34%'],
          formatter: '{value}°',
        },
        title: { offsetCenter: [0, '60%'], color: c.text, fontSize: 11, fontWeight: 700 },
        data: [{ value: feels, name: `FEELS · AIR ${air}°` }],
      },
    ],
  }
})
</script>

<template>
  <div class="panel gauge">
    <div class="ptitle">FEELS-LIKE LOAD</div>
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

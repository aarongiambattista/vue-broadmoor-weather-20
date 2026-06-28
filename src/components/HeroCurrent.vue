<script setup>
/**
 * HeroCurrent — large current-temperature readout with a condition chip, the
 * feels-like figure, and a full-width tempf sparkline (area gradient, no axes)
 * across the bottom. Sparkline follows the selected range and theme.
 */
import { computed } from 'vue'
import * as echarts from 'echarts'
import BaseChart from './BaseChart.vue'
import { useWeather } from '@/composables/useWeather'
import { themeColors, tooltipStyle } from '@/lib/themeColors'

const { state, current, series } = useWeather()

const sparkOption = computed(() => {
  const c = themeColors(state.theme)
  return {
    grid: { left: 0, right: 0, top: 6, bottom: 0 },
    xAxis: { type: 'category', show: false, data: series.value.cats, boundaryGap: false },
    yAxis: { type: 'value', show: false, scale: true },
    tooltip: {
      ...tooltipStyle(c),
      trigger: 'axis',
      formatter: (p) => `${p[0].axisValue}<br><b>${p[0].data}°F</b>`,
    },
    series: [
      {
        type: 'line',
        data: series.value.temp,
        smooth: true,
        symbol: 'none',
        lineStyle: { width: 2, color: c.temp },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: c.temp + '55' },
            { offset: 1, color: c.temp + '00' },
          ]),
        },
      },
    ],
  }
})
</script>

<template>
  <div class="hero">
    <div class="hero-top">
      <div>
        <div class="label">CURRENT TEMPERATURE</div>
        <div class="readout">
          <span class="big">{{ current.temp }}</span>
          <span class="deg">°F</span>
        </div>
      </div>
      <div class="hero-right">
        <div class="chip">{{ current.condition }}</div>
        <div class="feels-label">FEELS LIKE</div>
        <div class="feels-val">{{ current.feels }}°</div>
      </div>
    </div>
    <BaseChart :option="sparkOption" height="64px" />
  </div>
</template>

<style scoped>
.hero {
  flex: 2 1 320px;
  position: relative;
  overflow: hidden;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 20px;
  box-shadow: var(--shadow);
  padding: 24px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 210px;
}
.hero-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}
.label {
  font-size: 11px;
  letter-spacing: 0.16em;
  color: var(--muted);
  font-weight: 700;
}
.readout {
  display: flex;
  align-items: baseline;
  gap: 4px;
  margin-top: 6px;
}
.big {
  font-family: 'JetBrains Mono', monospace;
  font-size: 64px;
  font-weight: 700;
  color: var(--c-temp);
  letter-spacing: -0.03em;
  line-height: 0.9;
}
.deg {
  font-size: 26px;
  font-weight: 700;
  color: var(--c-temp);
}
.hero-right {
  text-align: right;
}
.chip {
  display: inline-block;
  padding: 5px 11px;
  border-radius: 999px;
  background: rgba(255, 107, 93, 0.12);
  color: var(--c-temp);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.04em;
}
.feels-label {
  margin-top: 12px;
  font-size: 12px;
  color: var(--muted);
  font-weight: 600;
}
.feels-val {
  font-family: 'JetBrains Mono', monospace;
  font-size: 24px;
  font-weight: 600;
  color: var(--text);
}
</style>

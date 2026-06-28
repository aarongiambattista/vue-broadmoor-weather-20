<script setup>
/**
 * PressureTendency — area line of barometric pressure over the range with a
 * forecast readout (arrow + label + sub-text) derived from the ~3h slope, and a
 * markLine at the latest value. Zoomable; reset via the exposed resetZoom().
 */
import { ref, computed } from 'vue'
import * as echarts from 'echarts'
import BaseChart from './BaseChart.vue'
import { useWeather } from '@/composables/useWeather'
import { themeColors, tooltipStyle } from '@/lib/themeColors'

const { state, series, rangeLabel, forecastInfo } = useWeather()
const chartRef = ref(null)

const fcColor = computed(() => {
  const d = forecastInfo.value.dir
  return d > 0 ? '#16a34a' : d < 0 ? 'var(--c-temp)' : 'var(--muted)'
})

const option = computed(() => {
  const c = themeColors(state.theme)
  const s = series.value
  const axL = { color: c.text, fontSize: 10, fontFamily: 'JetBrains Mono' }
  const last = s.press.length ? s.press[s.press.length - 1] : null
  return {
    tooltip: {
      ...tooltipStyle(c),
      trigger: 'axis',
      formatter: (p) => `${p[0].axisValue}<br><b style="color:${c.press}">${p[0].data} inHg</b>`,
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
      axisLabel: { ...axL, formatter: (v) => v.toFixed(2) },
      splitLine: { lineStyle: { color: c.split } },
      axisLine: { show: false },
    },
    dataZoom: [{ type: 'inside' }],
    series: [
      {
        type: 'line',
        data: s.press,
        smooth: true,
        symbol: 'none',
        lineStyle: { width: 2.6, color: c.press },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: c.press + '33' },
            { offset: 1, color: c.press + '00' },
          ]),
        },
        markLine: last == null
          ? undefined
          : {
              symbol: 'none',
              data: [{ yAxis: last }],
              lineStyle: { color: c.press, type: 'dashed', width: 1 },
              label: { color: c.press, fontFamily: 'JetBrains Mono', formatter: 'now', position: 'start' },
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
  <div class="panel press">
    <div class="head">
      <div>
        <div class="ptitle">BAROMETRIC TENDENCY</div>
        <div class="psub">Pressure trend &amp; simple forecast — {{ rangeLabel }}</div>
      </div>
      <div class="fc">
        <div class="fc-line">
          <span class="arrow" :style="{ color: fcColor }">{{ forecastInfo.arrow }}</span>
          <span class="fc-label">{{ forecastInfo.label }}</span>
        </div>
        <div class="fc-sub">{{ forecastInfo.sub }}</div>
      </div>
    </div>
    <BaseChart ref="chartRef" :option="option" height="236px" />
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
.press {
  flex: 1 1 360px;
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
.fc {
  text-align: right;
}
.fc-line {
  display: flex;
  align-items: center;
  gap: 6px;
  justify-content: flex-end;
}
.arrow {
  font-size: 22px;
  line-height: 1;
}
.fc-label {
  font-size: 17px;
  font-weight: 800;
  color: var(--text);
}
.fc-sub {
  font-size: 11.5px;
  color: var(--muted);
  font-weight: 600;
  max-width: 200px;
  margin-top: 3px;
}
</style>

<script setup>
/**
 * ComfortChart — temperature, feels-like and dew-point over the selected range.
 * Dew point is colored by value via a piecewise visualMap to show mugginess.
 * Inside dataZoom enables zoom/pan; App resets it through the exposed resetZoom().
 */
import { ref, computed } from 'vue'
import * as echarts from 'echarts'
import BaseChart from './BaseChart.vue'
import { useWeather } from '@/composables/useWeather'
import { themeColors, tooltipStyle } from '@/lib/themeColors'
import { dewWord } from '@/lib/derive'

const { state, series, rangeLabel } = useWeather()
const chartRef = ref(null)

const option = computed(() => {
  const c = themeColors(state.theme)
  const s = series.value
  const axL = { color: c.text, fontSize: 10, fontFamily: 'JetBrains Mono' }
  return {
    tooltip: {
      ...tooltipStyle(c),
      trigger: 'axis',
      formatter: (p) => {
        const v = {}
        p.forEach((x) => (v[x.seriesName] = x.data))
        const dp = v['Dew point']
        return (
          `${p[0].axisValue}<br>` +
          `<b style="color:${c.temp}">${v['Temp']}°F</b> air &nbsp; ` +
          `<span style="color:${c.press}">${v['Feels']}°</span> feels<br>` +
          `<span style="color:${c.dew}">${dp}°</span> dew · <b>${dewWord(dp)}</b>`
        )
      },
    },
    grid: { left: 38, right: 14, top: 14, bottom: 26 },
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
      axisLabel: { ...axL, formatter: '{value}°' },
      splitLine: { lineStyle: { color: c.split } },
      axisLine: { show: false },
    },
    visualMap: {
      show: false,
      seriesIndex: 1,
      dimension: 1,
      pieces: [
        { lte: 55, color: '#34c77b' },
        { gt: 55, lte: 62, color: '#34b5c7' },
        { gt: 62, lte: 68, color: '#f5b50a' },
        { gt: 68, lte: 73, color: '#ff9f43' },
        { gt: 73, color: '#ff5a5a' },
      ],
    },
    dataZoom: [{ type: 'inside' }],
    series: [
      {
        name: 'Temp',
        type: 'line',
        data: s.temp,
        smooth: true,
        symbol: 'none',
        z: 3,
        lineStyle: { width: 2.6, color: c.temp },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: c.temp + '30' },
            { offset: 1, color: c.temp + '00' },
          ]),
        },
      },
      { name: 'Dew point', type: 'line', data: s.dew, smooth: true, symbol: 'none', z: 2, lineStyle: { width: 3 } },
      {
        name: 'Feels',
        type: 'line',
        data: s.feels,
        smooth: true,
        symbol: 'none',
        z: 1,
        lineStyle: { width: 1.6, type: 'dashed', color: c.press },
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
  <div class="panel comfort">
    <div class="head">
      <div>
        <div class="ptitle">TEMPERATURE &amp; COMFORT</div>
        <div class="psub">
          Air temp · feels-like · dew point coloured by mugginess — {{ rangeLabel }}
        </div>
      </div>
      <div class="legend">
        <span class="leg"><span class="line temp"></span>TEMP</span>
        <span class="leg"><span class="line dash"></span>FEELS</span>
        <span class="leg"><span class="line dew"></span>DEW</span>
      </div>
    </div>
    <BaseChart ref="chartRef" :option="option" height="300px" />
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
.comfort {
  flex: 2 1 460px;
}
.head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 6px;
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
.legend {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  justify-content: flex-end;
}
.leg {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  font-weight: 700;
  color: var(--muted);
}
.line {
  width: 10px;
  height: 3px;
  border-radius: 2px;
}
.line.temp {
  background: var(--c-temp);
}
.line.dew {
  background: var(--c-dew);
}
.line.dash {
  height: 0;
  border-top: 2px dashed var(--c-press);
}
</style>

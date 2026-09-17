<script setup>
import { ref, computed } from 'vue'
import BaseChart from './BaseChart.vue'
import { useWeather } from '@/composables/useWeather'
import { themeColors, tooltipStyle } from '@/lib/themeColors'

const { state, series, seriesYearAgo } = useWeather()
const chartRef = ref(null)

const option = computed(() => {
  const c = themeColors(state.theme)
  const s = series.value
  const sY = seriesYearAgo.value
  const axL = { color: c.text, fontSize: 10, fontFamily: 'JetBrains Mono' }

  return {
    tooltip: {
      ...tooltipStyle(c),
      trigger: 'axis',
      formatter: (p) => {
        let res = `${p[0].axisValue}<br>`
        p.forEach(x => {
          let suffix = x.seriesName.includes('Temp') ? '°F' : '%'
          res += `<span style="color:${x.color}">●</span> <b>${x.seriesName}:</b> ${x.data}${suffix}<br>`
        })
        return res
      }
    },
    grid: { left: 40, right: 40, top: 20, bottom: 26 },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: s.cats, // Align year-ago to today's time categories
      axisLabel: { ...axL, hideOverlap: true },
      axisLine: { lineStyle: { color: c.grid } },
      axisTick: { show: false },
    },
    yAxis: [
      {
        type: 'value',
        scale: true,
        name: '',
        axisLabel: { ...axL, formatter: '{value}°' },
        splitLine: { lineStyle: { color: c.split } },
      },
      {
        type: 'value',
        scale: true,
        name: '',
        position: 'right',
        axisLabel: { ...axL, formatter: '{value}%' },
        splitLine: { show: false },
      }
    ],
    series: [
      {
        name: 'Temp (Today)',
        type: 'line',
        data: s.temp,
        smooth: true,
        symbol: 'none',
        lineStyle: { width: 2.6, color: c.temp },
        yAxisIndex: 0
      },
      {
        name: 'Temp (1 Yr Ago)',
        type: 'line',
        data: sY.temp,
        smooth: true,
        symbol: 'none',
        lineStyle: { width: 2.6, color: c.temp, type: 'dashed' },
        yAxisIndex: 0
      },
      {
        name: 'Hum (Today)',
        type: 'line',
        data: s.hum,
        smooth: true,
        symbol: 'none',
        lineStyle: { width: 2, color: c.dew },
        yAxisIndex: 1
      },
      {
        name: 'Hum (1 Yr Ago)',
        type: 'line',
        data: sY.hum,
        smooth: true,
        symbol: 'none',
        lineStyle: { width: 2, color: c.dew, type: 'dashed' },
        yAxisIndex: 1
      }
    ],
  }
})

function resetZoom() {
  chartRef.value?.getChart()?.dispatchAction({ type: 'dataZoom', start: 0, end: 100 })
}
defineExpose({ resetZoom })
</script>

<template>
  <div class="panel year-ago">
    <div class="head">
      <div>
        <div class="ptitle">YEAR-OVER-YEAR</div>
        <div class="psub">Today vs. exactly 1 year ago</div>
      </div>
      <div class="legend">
        <span class="leg"><span class="line temp"></span>Temp Today</span>
        <span class="leg"><span class="line temp-dash"></span>Temp 1 Yr Ago</span>
        <span class="leg"><span class="line hum"></span>Hum Today</span>
        <span class="leg"><span class="line hum-dash"></span>Hum 1 Yr Ago</span>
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
.year-ago {
  flex: 1 1 100%;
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
.line.temp { background: var(--c-temp); }
.line.temp-dash { height: 0; border-top: 2px dashed var(--c-temp); }
.line.hum { background: var(--c-dew); }
.line.hum-dash { height: 0; border-top: 2px dashed var(--c-dew); }
</style>

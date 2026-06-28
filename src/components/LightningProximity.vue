<script setup>
/**
 * LightningProximity — strikes grouped by distance band over a selectable window.
 *
 * Strikes are reconstructed from the row history (see derive.deriveStrikes): each
 * distinct lightning_time in the fetched window is one real strike with its
 * lightning_distance, so the histogram uses genuine data with no backend change.
 * The summary (total / % within 10mi / closest / storm trend) and the inverted
 * bar chart both recompute as the window toggles.
 */
import { ref, computed } from 'vue'
import BaseChart from './BaseChart.vue'
import SegmentedControl from './SegmentedControl.vue'
import { useWeather } from '@/composables/useWeather'
import { themeColors, tooltipStyle, LIGHTNING_BANDS, LIGHTNING_BAND_MIDS } from '@/lib/themeColors'
import { LIGHTNING_WINDOW_HOURS } from '@/lib/derive'

const { state, strikes, current, setLightningWindow, formatStrikeTime } = useWeather()

const WINDOWS = [
  { key: '1h', label: '1H' },
  { key: '3h', label: '3H' },
  { key: '6h', label: '6H' },
  { key: '12h', label: '12H' },
  { key: '24h', label: '24H' },
]

const bandIndex = (mi) => {
  const i = LIGHTNING_BANDS.findIndex((b) => mi < b.hi)
  return i < 0 ? LIGHTNING_BANDS.length - 1 : i
}
function binsForHours(hours) {
  const cutoff = Date.now() - hours * 3600_000
  const bins = [0, 0, 0, 0, 0]
  for (const s of strikes.value) if (s.time >= cutoff) bins[bandIndex(s.distanceMi)]++
  return bins
}
function closestForHours(hours) {
  const cutoff = Date.now() - hours * 3600_000
  let min = Infinity
  for (const s of strikes.value) if (s.time >= cutoff && s.distanceMi < min) min = s.distanceMi
  return min === Infinity ? null : min
}
const wmean = (bins) => {
  const tot = bins.reduce((a, b) => a + b, 0)
  return tot ? bins.reduce((a, b, i) => a + b * LIGHTNING_BAND_MIDS[i], 0) / tot : 0
}

const hours = computed(() => LIGHTNING_WINDOW_HOURS[state.lightningWindow] || 24)
const bins = computed(() => binsForHours(hours.value))

const summary = computed(() => {
  const b = bins.value
  const total = b.reduce((x, y) => x + y, 0)
  const within10 = b[0] + b[1] + b[2]
  const closest = closestForHours(hours.value)
  const receding = wmean(binsForHours(1)) >= wmean(binsForHours(24))
  return {
    total,
    within10pct: total ? Math.round((within10 / total) * 100) + '%' : '0%',
    closest: closest == null ? '–' : closest.toFixed(1),
    trend: receding ? 'Receding' : 'Approaching',
    trendColor: receding ? '#16a34a' : 'var(--c-temp)',
  }
})

const windowLabel = computed(
  () =>
    ({
      '1h': 'last hour',
      '3h': 'last 3 hours',
      '6h': 'last 6 hours',
      '12h': 'last 12 hours',
      '24h': 'last 24 hours',
    })[state.lightningWindow] || 'last 24 hours',
)

const lastStrikeDist = computed(() => {
  const d = +current.value.lightDist
  return Number.isNaN(d) ? null : d
})

const option = computed(() => {
  const c = themeColors(state.theme)
  return {
    tooltip: {
      ...tooltipStyle(c),
      trigger: 'item',
      formatter: (p) =>
        `${LIGHTNING_BANDS[p.dataIndex].label} · <b>${LIGHTNING_BANDS[p.dataIndex].risk}</b><br>` +
        `${p.data} strike${p.data === 1 ? '' : 's'}`,
    },
    grid: { left: 66, right: 44, top: 6, bottom: 6 },
    xAxis: {
      type: 'value',
      axisLabel: { show: false },
      splitLine: { lineStyle: { color: c.split } },
      axisLine: { show: false },
    },
    yAxis: {
      type: 'category',
      inverse: true,
      data: LIGHTNING_BANDS.map((b) => b.label),
      axisLabel: { color: c.text, fontSize: 11, fontWeight: 600, fontFamily: 'JetBrains Mono' },
      axisLine: { show: false },
      axisTick: { show: false },
    },
    series: [
      {
        type: 'bar',
        barWidth: '54%',
        showBackground: true,
        backgroundStyle: { color: c.split, borderRadius: 7 },
        data: bins.value.map((v, i) => ({
          value: v,
          itemStyle: { color: LIGHTNING_BANDS[i].color, borderRadius: [0, 7, 7, 0] },
        })),
        label: {
          show: true,
          position: 'right',
          formatter: '{c}',
          color: c.text,
          fontFamily: 'JetBrains Mono',
          fontWeight: 700,
          fontSize: 12,
        },
      },
    ],
  }
})
const chartRef = ref(null)
</script>

<template>
  <section class="lightning-panel">
    <header class="lp-head">
      <div>
        <div class="lp-title">LIGHTNING PROXIMITY</div>
        <div class="lp-sub">Strikes grouped by distance band — {{ windowLabel }}</div>
      </div>
      <SegmentedControl
        :options="WINDOWS"
        :model-value="state.lightningWindow"
        @update:model-value="setLightningWindow"
      />
    </header>

    <div class="lp-body">
      <div class="lp-summary">
        <div class="last-strike" v-if="lastStrikeDist != null">
          <div class="bolt">⚡</div>
          <div>
            <div class="ls-label">LAST STRIKE</div>
            <div class="ls-val">{{ lastStrikeDist.toFixed(2) }} mi</div>
            <div class="ls-when">Detected {{ formatStrikeTime(current.lightTime) }}</div>
          </div>
        </div>
        <div class="last-strike empty" v-else>
          <div class="bolt">⚡</div>
          <div>
            <div class="ls-label">LAST STRIKE</div>
            <div class="ls-val">– mi</div>
            <div class="ls-when none">No strikes on record</div>
          </div>
        </div>

        <div class="stat-grid">
          <div class="stat">
            <div class="stat-val">{{ summary.total }}</div>
            <div class="stat-label">TOTAL STRIKES</div>
          </div>
          <div class="stat">
            <div class="stat-val accent">{{ summary.within10pct }}</div>
            <div class="stat-label">WITHIN 10 MI</div>
          </div>
          <div class="stat">
            <div class="stat-val">{{ summary.closest }}</div>
            <div class="stat-label">CLOSEST · MI</div>
          </div>
          <div class="stat">
            <div class="stat-val trend" :style="{ color: summary.trendColor }">
              {{ summary.trend }}
            </div>
            <div class="stat-label">STORM TREND</div>
          </div>
        </div>
      </div>

      <div class="lp-chart-wrap">
        <BaseChart ref="chartRef" :option="option" height="236px" />
        <div class="lp-hints">
          <span>◀ NEARER · HIGHER RISK</span>
          <span>FARTHER ▶</span>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.lightning-panel {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 20px;
  box-shadow: var(--shadow);
  padding: 20px;
  font-family: 'Manrope', system-ui, sans-serif;
}
.lp-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}
.lp-title {
  font-size: 13px;
  font-weight: 800;
  color: var(--text);
  letter-spacing: 0.02em;
}
.lp-sub {
  font-size: 11.5px;
  color: var(--muted);
  font-weight: 600;
  margin-top: 2px;
}
.lp-body {
  display: flex;
  gap: 18px;
  flex-wrap: wrap;
  align-items: stretch;
}
.lp-summary {
  flex: 1 1 240px;
  display: flex;
  flex-direction: column;
  gap: 11px;
}
.last-strike {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 14px 16px;
  border-radius: 15px;
  border: 1px solid var(--border);
  background: linear-gradient(135deg, rgba(245, 181, 10, 0.12), rgba(255, 159, 67, 0.05));
}
.bolt {
  width: 44px;
  height: 44px;
  border-radius: 13px;
  background: rgba(245, 181, 10, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 23px;
  flex-shrink: 0;
}
.ls-label {
  font-size: 10.5px;
  letter-spacing: 0.12em;
  color: var(--muted);
  font-weight: 700;
}
.ls-val {
  font-family: 'JetBrains Mono', monospace;
  font-size: 23px;
  font-weight: 600;
  color: var(--text);
  line-height: 1.1;
}
.ls-when {
  font-size: 11px;
  color: #16a34a;
  font-weight: 700;
}
.ls-when.none {
  color: var(--faint);
}
.stat-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
.stat {
  padding: 12px 13px;
  background: var(--surface2);
  border: 1px solid var(--border);
  border-radius: 13px;
}
.stat-val {
  font-family: 'JetBrains Mono', monospace;
  font-size: 21px;
  font-weight: 600;
  color: var(--text);
}
.stat-val.accent {
  color: var(--c-temp);
}
.stat-val.trend {
  font-family: 'Manrope', sans-serif;
  font-size: 15px;
  font-weight: 800;
  line-height: 1.5;
}
.stat-label {
  font-size: 10px;
  letter-spacing: 0.08em;
  color: var(--muted);
  font-weight: 700;
}
.lp-chart-wrap {
  flex: 2 1 360px;
  min-width: 300px;
  display: flex;
  flex-direction: column;
}
.lp-hints {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 4px;
  padding: 0 8px;
}
.lp-hints span {
  font-size: 10px;
  font-weight: 700;
  color: var(--muted);
  letter-spacing: 0.04em;
}
</style>

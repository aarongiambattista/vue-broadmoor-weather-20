<script setup>
/**
 * LightningProximity — displays recent lightning statistics.
 */
import { computed } from 'vue'
import { useWeather } from '@/composables/useWeather'

const { current, formatStrikeTime } = useWeather()

const lastStrikeDist = computed(() => {
  const d = +current.value.lightDist
  return Number.isNaN(d) ? null : d
})
</script>

<template>
  <section class="lightning-panel">
    <header class="lp-head">
      <div>
        <div class="lp-title">LIGHTNING PROXIMITY</div>
        <div class="lp-sub">Current lightning activity</div>
      </div>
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
            <div class="stat-val">{{ current.lightHour }}</div>
            <div class="stat-label">STRIKES / HOUR</div>
          </div>
          <div class="stat">
            <div class="stat-val">{{ current.lightDay }}</div>
            <div class="stat-label">STRIKES / DAY</div>
          </div>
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
  flex: 1 1 320px;
  display: flex;
  flex-direction: column;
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
  flex: 1;
}
.lp-summary {
  flex: 1 1 240px;
  display: flex;
  flex-direction: column;
  gap: 11px;
  justify-content: center;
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
.stat-label {
  font-size: 10px;
  letter-spacing: 0.08em;
  color: var(--muted);
  font-weight: 700;
}
</style>

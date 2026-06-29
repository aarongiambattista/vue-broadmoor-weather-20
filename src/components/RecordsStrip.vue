<script setup>
/**
 * RecordsStrip — extremes cards (Temperature, Humidity, Wind, Pressure) each
 * showing 30-day and all-time hi/lo. Values come from the server stats aggregate
 * exposed by the store (records).
 */
import { useWeather } from '@/composables/useWeather'

const { records } = useWeather()
</script>

<template>
  <div>
    <div class="strip-kicker">EXTREMES · 30-DAY RANGE &amp; ALL-TIME RECORDS</div>
    <div class="records">
      <div v-for="r in records" :key="r.name" class="rec-card">
        <div class="rec-head">
          <span class="rec-name">{{ r.name }}</span>
          <span class="rec-unit">{{ r.unit }}</span>
        </div>
        <div class="rec-body">
          <div>
            <div class="rec-period">30-DAY</div>
            <div class="rec-row"><span class="hi">▲</span><span class="rv">{{ r.hi30 }}</span></div>
            <div class="rec-row"><span class="lo">▼</span><span class="rv">{{ r.lo30 }}</span></div>
          </div>
          <div class="divider"></div>
          <div class="right">
            <div class="rec-period">ALL-TIME</div>
            <div class="rec-row r"><span class="hi">▲</span><span class="rv strong">{{ r.hiAll }}</span></div>
            <div class="rec-row r"><span class="lo">▼</span><span class="rv strong">{{ r.loAll }}</span></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.strip-kicker {
  font-size: 11px;
  letter-spacing: 0.16em;
  color: var(--muted);
  font-weight: 700;
  margin: 2px 0 12px 2px;
}
.records {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 12px;
}
.rec-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 16px;
  box-shadow: var(--shadow);
  padding: 16px;
}
.rec-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}
.rec-name {
  font-size: 12px;
  letter-spacing: 0.08em;
  color: var(--muted);
  font-weight: 700;
}
.rec-unit {
  font-size: 10px;
  color: var(--faint);
  font-weight: 700;
  letter-spacing: 0.06em;
}
.rec-body {
  display: flex;
  justify-content: space-between;
}
.rec-period {
  font-size: 10px;
  color: var(--faint);
  font-weight: 700;
  letter-spacing: 0.06em;
  margin-bottom: 2px;
}
.rec-row {
  display: flex;
  align-items: baseline;
  gap: 6px;
}
.rec-row.r {
  justify-content: flex-end;
}
.hi {
  color: var(--c-temp);
  font-size: 11px;
}
.lo {
  color: var(--c-hum);
  font-size: 11px;
}
.rv {
  font-family: 'JetBrains Mono', monospace;
  font-size: 17px;
  font-weight: 600;
  color: var(--text);
}
.rv.strong {
  font-weight: 700;
}
.divider {
  width: 1px;
  background: var(--border);
}
.right {
  text-align: right;
}

/* On narrow screens each card spans the full width, so the default space-between
   would fling the 30-day and all-time columns to the far edges (large center gap).
   Cap the body to a compact, centered cluster that mirrors the desktop card
   proportions. Desktop is unaffected. */
@media (max-width: 640px) {
  .rec-body {
    max-width: 240px;
    margin-left: auto;
    margin-right: auto;
  }
}
</style>

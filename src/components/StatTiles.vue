<script setup>
/**
 * StatTiles — the six hero stat tiles (humidity, wind, pressure, dew point, UV,
 * solar). Each tile: muted label, big mono value in its accent color, faint
 * sub-line. Values + sub-lines come straight from the store's `current` plus the
 * pressure forecast label.
 */
import { computed } from 'vue'
import { useWeather } from '@/composables/useWeather'

const { current, forecastInfo } = useWeather()

const tiles = computed(() => [
  {
    label: 'HUMIDITY',
    value: current.value.hum,
    unit: '%',
    color: 'var(--c-hum)',
    sub: `Indoor ${current.value.humIn}%`,
  },
  {
    label: 'WIND',
    value: current.value.wind,
    unit: ' mph',
    color: 'var(--c-wind)',
    sub: `${current.value.windCard} · gust ${current.value.gust}`,
  },
  {
    label: 'PRESSURE',
    value: current.value.press,
    unit: '',
    color: 'var(--c-press)',
    sub: `inHg · ${forecastInfo.value.label}`,
  },
  {
    label: 'DEW POINT',
    value: current.value.dew,
    unit: '°',
    color: 'var(--c-dew)',
    sub: current.value.dewWord,
  },
  {
    label: 'UV INDEX',
    value: current.value.uv,
    unit: '',
    color: 'var(--c-solar)',
    sub: current.value.uvExposure,
  },
  {
    label: 'SOLAR',
    value: current.value.solar,
    unit: '',
    color: 'var(--text)',
    sub: 'W/m²',
  },
])
</script>

<template>
  <div class="tiles">
    <div v-for="t in tiles" :key="t.label" class="tile">
      <div class="tile-label">{{ t.label }}</div>
      <div class="tile-value" :style="{ color: t.color }">
        {{ t.value }}<span class="unit">{{ t.unit }}</span>
      </div>
      <div class="tile-sub">{{ t.sub }}</div>
    </div>
  </div>
</template>

<style scoped>
.tiles {
  flex: 3 1 380px;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 12px;
}
.tile {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 16px;
  box-shadow: var(--shadow);
  padding: 15px 16px;
}
.tile-label {
  font-size: 10.5px;
  letter-spacing: 0.12em;
  color: var(--muted);
  font-weight: 700;
}
.tile-value {
  font-family: 'JetBrains Mono', monospace;
  font-size: 28px;
  font-weight: 600;
  margin-top: 4px;
}
.unit {
  font-size: 15px;
}
.tile-sub {
  font-size: 11px;
  color: var(--faint);
  font-weight: 600;
  margin-top: 2px;
}
</style>

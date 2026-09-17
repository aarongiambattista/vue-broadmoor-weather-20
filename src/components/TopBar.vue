<script setup>
/**
 * TopBar — title block plus the live pill and the range / theme segmented
 * controls. Range and theme write straight to the shared store; the reset-zoom
 * button is emitted up to App, which holds refs to the zoomable charts.
 */
import SegmentedControl from './SegmentedControl.vue'
import { useWeather } from '@/composables/useWeather'
import { usePushNotifications } from '@/composables/usePushNotifications'

defineEmits(['reset-zoom', 'open-alerts'])

const { state, setRange, setTheme, fetchData } = useWeather()
const { isSubscribed } = usePushNotifications()

const RANGES = [
  { key: '24h', label: '24H' },
  { key: '7d', label: '7D' },
  { key: '30d', label: '30D' },
]
const THEMES = [
  { key: 'aurora', label: 'Aurora' },
  { key: 'observatory', label: 'Observatory' },
]
</script>

<template>
  <div class="topbar">
    <div class="title-block">
      <div class="kicker">BROADMOOR · HOME STATION</div>
      <div class="title">Weather Observatory</div>
    </div>

    <div class="controls">
      <div class="live-pill">
        <span class="dot"></span>
        <span class="live-text">LIVE · {{ state.lastSyncTime }}</span>
      </div>

      <SegmentedControl
        :options="RANGES"
        :model-value="state.range"
        @update:model-value="setRange"
      />
      <SegmentedControl
        :options="THEMES"
        :model-value="state.theme"
        @update:model-value="setTheme"
      />

      <button class="action-btn alert-btn" @click="$emit('open-alerts')">
        <span class="btn-icon">⚡</span>
        <span>ALERTS</span>
        <span v-if="isSubscribed" class="active-badge"></span>
      </button>

      <button class="action-btn" @click="fetchData()">SYNC API</button>
      <button class="action-btn" @click="$emit('reset-zoom')">RESET ZOOM</button>
    </div>
  </div>
</template>

<style scoped>
.topbar {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 18px;
  flex-wrap: wrap;
  margin-bottom: 22px;
  max-width: 1320px;
  margin-left: auto;
  margin-right: auto;
}
.kicker {
  font-size: 12px;
  letter-spacing: 0.18em;
  color: var(--muted);
  font-weight: 700;
  margin-bottom: 4px;
}
.title {
  font-size: 32px;
  font-weight: 800;
  color: var(--text);
  letter-spacing: -0.025em;
  line-height: 1;
}
.controls {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.live-pill {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 13px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 11px;
  box-shadow: var(--shadow);
}
.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #16c089;
  animation: pulseDot 2.2s infinite;
}
.live-text {
  font-family: 'JetBrains Mono', monospace;
  font-size: 12px;
  font-weight: 600;
  color: var(--text);
  letter-spacing: 0.02em;
}
.action-btn {
  padding: 8px 14px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 11px;
  font-size: 12.5px;
  font-weight: 700;
  letter-spacing: 0.03em;
  color: var(--muted);
  cursor: pointer;
  font-family: inherit;
  box-shadow: var(--shadow);
}
.action-btn:hover {
  color: var(--text);
}
.alert-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  position: relative;
}
.btn-icon {
  font-size: 13px;
}
.active-badge {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #16c089;
  box-shadow: 0 0 6px #16c089;
}
</style>

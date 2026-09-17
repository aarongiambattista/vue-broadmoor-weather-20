<script setup>
/**
 * App — the single scrolling dashboard. Sets [data-theme] on the root wrapper so
 * every panel's CSS variables (and, via the store, every chart palette) follow
 * the theme. Owns the fetch lifecycle and auto-refresh listeners (mirroring the
 * original app), and routes RESET ZOOM to the two zoomable charts.
 */
import { ref, onMounted, onBeforeUnmount, useTemplateRef } from 'vue'
import TopBar from './components/TopBar.vue'
import HeroCurrent from './components/HeroCurrent.vue'
import StatTiles from './components/StatTiles.vue'
import ComfortChart from './components/ComfortChart.vue'
import WindRose from './components/WindRose.vue'
import PressureTendency from './components/PressureTendency.vue'
import RainAccumulation from './components/RainAccumulation.vue'
import UvGauge from './components/UvGauge.vue'
import FeelsLikeGauge from './components/FeelsLikeGauge.vue'
import UvChart from './components/UvChart.vue'
import SolarChart from './components/SolarChart.vue'
import LightningProximity from './components/LightningProximity.vue'
import StormPrediction from './components/StormPrediction.vue'
import YearAgoChart from './components/YearAgoChart.vue'
import RecordsStrip from './components/RecordsStrip.vue'
import AlertSettingsModal from './components/AlertSettingsModal.vue'
import { useWeather } from '@/composables/useWeather'
import { usePushNotifications } from '@/composables/usePushNotifications'

const { state, fetchData, maybeRefresh, startAutoRefresh, stopAutoRefresh } = useWeather()
const { registerServiceWorker, checkSubscription } = usePushNotifications()

const showAlertsModal = ref(false)

const comfortRef = useTemplateRef('comfortRef')
const pressRef = useTemplateRef('pressRef')
const uvRef = useTemplateRef('uvRef')
const solarRef = useTemplateRef('solarRef')
const yearAgoRef = useTemplateRef('yearAgoRef')

function onResetZoom() {
  comfortRef.value?.resetZoom()
  pressRef.value?.resetZoom()
  uvRef.value?.resetZoom()
  solarRef.value?.resetZoom()
  yearAgoRef.value?.resetZoom()
}

let onVisibility, onResume

onMounted(async () => {
  fetchData()
  startAutoRefresh()
  await registerServiceWorker()
  await checkSubscription()

  // Foreground resume triggers an immediate (stale-gated) refresh, since timers
  // are paused while backgrounded — reopening a long-idle app gets fresh data.
  onVisibility = () => {
    if (document.visibilityState === 'visible') maybeRefresh()
  }
  onResume = () => maybeRefresh()
  document.addEventListener('visibilitychange', onVisibility)
  window.addEventListener('focus', onResume)
  window.addEventListener('pageshow', onResume)
})

onBeforeUnmount(() => {
  stopAutoRefresh()
  document.removeEventListener('visibilitychange', onVisibility)
  window.removeEventListener('focus', onResume)
  window.removeEventListener('pageshow', onResume)
})
</script>

<template>
  <div class="root" :data-theme="state.theme">
    <TopBar @reset-zoom="onResetZoom" @open-alerts="showAlertsModal = true" />
    <AlertSettingsModal :show="showAlertsModal" @close="showAlertsModal = false" />

    <div class="content">
      <!-- Hero + stat tiles -->
      <div class="row">
        <HeroCurrent />
        <StatTiles />
      </div>

      <!-- Row A: comfort + wind rose -->
      <div class="row">
        <ComfortChart ref="comfortRef" />
        <WindRose />
      </div>

      <!-- Row B: pressure + rain -->
      <div class="row">
        <PressureTendency ref="pressRef" />
        <RainAccumulation />
      </div>

      <!-- Row C: gauges -->
      <div class="row">
        <UvGauge />
        <FeelsLikeGauge />
      </div>

      <!-- Row D: uv + solar charts -->
      <div class="row">
        <UvChart ref="uvRef" />
        <SolarChart ref="solarRef" />
      </div>

      <!-- Lightning & Storm -->
      <div class="row">
        <LightningProximity />
        <StormPrediction />
      </div>

      <!-- Year Over Year -->
      <div class="row">
        <YearAgoChart ref="yearAgoRef" />
      </div>

      <!-- Records -->
      <RecordsStrip />

      <div class="footer">
        Live from your WeatherData feed · charts are zoomable + hoverable
      </div>
    </div>
  </div>
</template>

<style scoped>
.root {
  min-height: 100vh;
  /* Base padding + device safe-area insets so the header clears the status bar /
     notch on native (Capacitor) and notched browsers. On the web these insets
     resolve to 0, leaving the original 24/22/30 spacing unchanged. */
  padding: calc(24px + env(safe-area-inset-top)) calc(22px + env(safe-area-inset-right))
    calc(30px + env(safe-area-inset-bottom)) calc(22px + env(safe-area-inset-left));
  background: var(--bg);
  color: var(--text);
  font-family: 'Manrope', system-ui, sans-serif;
  transition:
    background 0.45s ease,
    color 0.45s ease;
}
.content {
  max-width: 1320px;
  margin: 0 auto;
}
.row {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}
.block {
  margin-bottom: 16px;
}
.footer {
  margin-top: 18px;
  font-size: 11px;
  color: var(--faint);
  font-weight: 600;
  text-align: center;
  letter-spacing: 0.03em;
}
</style>

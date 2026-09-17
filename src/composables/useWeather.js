/**
 * useWeather — single shared reactive store for the dashboard.
 *
 * Holds UI state (theme, range, lightning window) plus the fetched WeatherData
 * rows and server hi/lo aggregates, and exposes derived series for every panel.
 * One module-level store instance is shared by all components (import & use).
 *
 * Data contract matches the original app:
 *   GET /api/GetWeather       → array of rows, newest first (TOP 1000 by dateutc)
 *   GET /api/GetWeatherStats  → { stats30d, statsAllTime } with *_high / *_low
 *
 * Both web and native builds fetch directly from the standalone Function App
 * (`broadmoorapi.azurewebsites.net`), NOT through the Static Web Apps linked-API
 * route — so this app has no dependency on any SWA's linked API. Hitting the
 * Function App directly means its own App Service CORS settings apply cleanly:
 * add the web origin (https://broadmoorweather.giambattista.io) under the Function
 * App → CORS → Allowed Origins. The functions are anonymous (no key needed) and
 * the requests are simple GETs (no preflight). Native (Capacitor) routes the same
 * URL via CapacitorHttp, bypassing CORS entirely. Override with VITE_API_BASE.
 */
import { reactive, computed, readonly } from 'vue'
import {
  buildSeries,
  forecast,
  windRose,
  deriveStrikes,
  rainAccumulation,
  derivePotentialPrecipitation,
  conditionChip,
  cardinal,
  dewWord,
  uvExposure,
  uvBand,
  rowLabelDate,
  rowTime,
  getCstParts,
} from '@/lib/derive'

const API_BASE = import.meta.env.VITE_API_BASE || 'https://broadmoorapi.azurewebsites.net'

// If the data on screen is older than this, force a fresh fetch (stops the app
// showing hours-old readings after sitting in the background).
const REFRESH_THRESHOLD_MS = 60 * 60 * 1000 // 1 hour
const STALE_CHECK_INTERVAL_MS = 5 * 60 * 1000 // 5 minutes

const state = reactive({
  theme: localStorage.getItem('bw-theme') || 'aurora',
  range: '24h',
  lightningWindow: '24h',
  loadedHours: 0,
  rows: [],
  yearAgoRows: [],
  stats: { stats30d: null, statsAllTime: null },
  isFetching: false,
  lastSyncTime: '--',
  lastFetchTime: 0,
  error: null,
})

let staleTimer = null

/** Latest reading (newest row), with safe defaults until data lands. */
const latest = computed(() => state.rows[0] || {})

const current = computed(() => {
  const l = latest.value
  const has = state.rows.length > 0
  const fmt = (v, d = '--') => (v == null || v === '' ? d : v)
  return {
    temp: fmt(l.tempf),
    feels: fmt(l.feelsLike),
    condition: has ? conditionChip(l.tempf, l.humidity, l.dewPoint) : '--',
    hum: fmt(l.humidity),
    humIn: fmt(l.humidityin),
    wind: fmt(l.windspeedmph),
    gust: fmt(l.windgustmph),
    windDir: l.winddir,
    windCard: l.winddir != null ? `${cardinal(l.winddir)} ${Math.round(+l.winddir)}°` : '--',
    press: fmt(l.baromrelin),
    dew: fmt(l.dewPoint),
    dewWord: has ? dewWord(l.dewPoint) : '--',
    uv: fmt(l.uv),
    uvExposure: has ? uvExposure(l.uv) : '',
    uvBand: uvBand(l.uv),
    solar: fmt(l.solarradiation),
    lightDist: l.lightning_distance,
    lightTime: l.lightning_time,
    lightHour: fmt(l.lightning_hour, 0),
    lightDay: fmt(l.lightning_day, 0),
  }
})

const series = computed(() => buildSeries(state.rows, state.range))
const seriesYearAgo = computed(() => buildSeries(state.yearAgoRows, '24h'))
const forecastInfo = computed(() => forecast(state.rows))
const rose = computed(() => windRose(state.rows))
const strikes = computed(() => deriveStrikes(state.rows))
const rain = computed(() => rainAccumulation(latest.value))
const potentialPrecip = computed(() => derivePotentialPrecipitation(latest.value, forecastInfo.value))

const rangeLabel = computed(
  () =>
    ({ '24h': 'last 24 hours', '7d': 'last 7 days', '30d': 'last 30 days' })[state.range] ||
    'last 24 hours',
)

/** Records strip rows: server-computed 30-day and all-time hi/lo. */
const records = computed(() => {
  const s30 = state.stats.stats30d || {}
  const sAll = state.stats.statsAllTime || {}
  const v = (x) => (x == null ? '–' : String(x))
  return [
    {
      name: 'TEMPERATURE',
      unit: '°F',
      hi30: v(s30.temp_high),
      lo30: v(s30.temp_low),
      hiAll: v(sAll.temp_high),
      loAll: v(sAll.temp_low),
    },
    {
      name: 'HUMIDITY',
      unit: '%',
      hi30: v(s30.humidity_high),
      lo30: v(s30.humidity_low),
      hiAll: v(sAll.humidity_high),
      loAll: v(sAll.humidity_low),
    },
    {
      name: 'WIND SPEED',
      unit: 'mph',
      hi30: v(s30.wind_high),
      lo30: v(s30.wind_low),
      hiAll: v(sAll.wind_high),
      loAll: v(sAll.wind_low),
    },
    {
      name: 'PRESSURE',
      unit: 'inHg',
      hi30: v(s30.pressure_high),
      lo30: v(s30.pressure_low),
      hiAll: v(sAll.pressure_high),
      loAll: v(sAll.pressure_low),
    },
  ]
})

function setTheme(theme) {
  state.theme = theme
  localStorage.setItem('bw-theme', theme)
}
async function setRange(range) {
  state.range = range
  const hoursMap = { '24h': 24, '7d': 168, '30d': 720 }
  const neededHours = hoursMap[range] || 24

  if (neededHours > state.loadedHours) {
    await fetchData(neededHours)
  }
}
function setLightningWindow(w) {
  state.lightningWindow = w
}

async function fetchData(forceHours = null) {
  if (state.isFetching) return
  state.isFetching = true
  try {
    const hoursMap = { '24h': 24, '7d': 168, '30d': 720 }
    const targetHours = forceHours || hoursMap[state.range] || 24

    const [weatherRes, statsRes, yearAgoRes] = await Promise.all([
      fetch(`${API_BASE}/api/GetWeather?hours=${targetHours}`),
      fetch(`${API_BASE}/api/GetWeatherStats`),
      fetch(`${API_BASE}/api/GetWeatherYearAgo`).catch(() => ({ ok: false })),
    ])
    const data = await weatherRes.json()
    const stats = await statsRes.json()
    
    let yearAgoData = []
    if (yearAgoRes && yearAgoRes.ok) {
      try {
        yearAgoData = await yearAgoRes.json()
      } catch (e) {
        console.warn('Failed to parse year ago data', e)
      }
    }

    state.rows = Array.isArray(data) ? data : []
    state.yearAgoRows = Array.isArray(yearAgoData) ? yearAgoData : []
    state.loadedHours = targetHours
    state.stats = {
      stats30d: stats?.stats30d || null,
      statsAllTime: stats?.statsAllTime || null,
    }

    if (state.rows.length) {
      const l = state.rows[0]
      const p = getCstParts(rowTime(l))
      if (p) {
        state.lastSyncTime = p.time12
      }
    }
    state.error = null
    state.lastFetchTime = Date.now()
  } catch (err) {
    console.error('Failed to fetch weather data:', err)
    state.error = err?.message || 'Fetch failed'
  } finally {
    state.isFetching = false
  }
}

function maybeRefresh() {
  if (state.isFetching) return
  if (!state.lastFetchTime) {
    fetchData()
    return
  }
  if (Date.now() - state.lastFetchTime >= REFRESH_THRESHOLD_MS) fetchData()
}

function startAutoRefresh() {
  stopAutoRefresh()
  staleTimer = setInterval(maybeRefresh, STALE_CHECK_INTERVAL_MS)
}
function stopAutoRefresh() {
  if (staleTimer) clearInterval(staleTimer)
  staleTimer = null
}

/** "Detected Sat 4:05 PM"-style label for the last strike in CST. */
function formatStrikeTime(time) {
  if (!time) return '--'
  const numTime = typeof time === 'string' && !Number.isNaN(+time) ? +time : (typeof time === 'number' ? time : Date.parse(time))
  const p = getCstParts(numTime)
  return p ? p.strikeFmt : '--'
}

export function useWeather() {
  return {
    state: readonly(state),
    // derived
    current,
    series,
    seriesYearAgo,
    forecastInfo,
    rose,
    strikes,
    rain,
    potentialPrecip,
    records,
    rangeLabel,
    latest,
    // actions
    setTheme,
    setRange,
    setLightningWindow,
    fetchData,
    maybeRefresh,
    startAutoRefresh,
    stopAutoRefresh,
    // utils
    formatStrikeTime,
    rowLabelDate,
  }
}

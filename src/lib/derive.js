/**
 * derive.js — pure helpers that turn raw WeatherData rows into the shapes each
 * panel needs. Ported from the prototype's logic class (cardinal/dewWord/forecast
 * /comfort) and extended to bin, slice, and reconstruct series from the real API.
 *
 * The API returns up to 1000 rows ordered by `dateutc` DESC (latest first), the
 * same contract the original app relied on. Every helper here is defensive about
 * missing fields so a sparse row never throws.
 */

const DIRS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW']

const RANGE_HOURS = { '24h': 24, '7d': 168, '30d': 720 }
export const LIGHTNING_WINDOW_HOURS = { '1h': 1, '3h': 3, '6h': 6, '12h': 12, '24h': 24 }

/** 16-point compass label for a wind bearing in degrees. */
export function cardinal(deg) {
  if (deg == null || Number.isNaN(+deg)) return '--'
  return DIRS[Math.round(+deg / 22.5) % 16]
}

/** Comfort word from dew point (°F). */
export function dewWord(d) {
  if (d == null || Number.isNaN(+d)) return '--'
  d = +d
  if (d <= 55) return 'Comfortable'
  if (d <= 62) return 'Pleasant'
  if (d <= 68) return 'Sticky'
  if (d <= 73) return 'Humid'
  return 'Oppressive'
}

/** Short "Hot & Humid"-style condition chip from temp + humidity + dew point. */
export function conditionChip(tempf, humidity, dewPoint) {
  const t = +tempf
  if (Number.isNaN(t)) return '--'
  const muggy = (+dewPoint >= 68) || (+humidity >= 70)
  const dry = +humidity <= 35
  let temp
  if (t >= 90) temp = 'Hot'
  else if (t >= 78) temp = 'Warm'
  else if (t >= 60) temp = 'Mild'
  else if (t >= 45) temp = 'Cool'
  else if (t >= 32) temp = 'Cold'
  else temp = 'Freezing'
  if (muggy) return `${temp} & Humid`
  if (dry) return `${temp} & Dry`
  return `${temp} & Clear`
}

/** UV exposure band for the gauge title, e.g. "UV · LOW". */
export function uvBand(uv) {
  const v = +uv
  if (Number.isNaN(v)) return 'UV'
  if (v <= 2) return 'UV · LOW'
  if (v <= 5) return 'UV · MODERATE'
  if (v <= 7) return 'UV · HIGH'
  if (v <= 10) return 'UV · VERY HIGH'
  return 'UV · EXTREME'
}

/** Sub-line exposure label for the UV stat tile. */
export function uvExposure(uv) {
  const v = +uv
  if (Number.isNaN(v)) return ''
  if (v <= 2) return 'Low exposure'
  if (v <= 5) return 'Moderate exposure'
  if (v <= 7) return 'High exposure'
  if (v <= 10) return 'Very high exposure'
  return 'Extreme exposure'
}

/** Epoch ms for a row. Prefers numeric `dateutc`, falls back to parsing `date`. */
export function rowTime(row) {
  if (row == null) return NaN
  if (typeof row.dateutc === 'number') return row.dateutc
  if (row.dateutc != null && !Number.isNaN(+row.dateutc)) return +row.dateutc
  if (row.date) {
    const t = Date.parse(row.date)
    if (!Number.isNaN(t)) return t
  }
  if (row.LocalTimeCST) {
    const t = Date.parse(row.LocalTimeCST)
    if (!Number.isNaN(t)) return t
  }
  return NaN
}

/** Best display Date for a row — LocalTimeCST when present (already Central). */
export function rowLabelDate(row) {
  if (row?.LocalTimeCST) {
    const t = Date.parse(row.LocalTimeCST)
    if (!Number.isNaN(t)) return new Date(t)
  }
  const t = rowTime(row)
  return Number.isNaN(t) ? null : new Date(t)
}

/** Rows sorted ascending in time (oldest → newest), filtered to valid timestamps. */
export function ascending(rows) {
  return (rows || [])
    .filter((r) => !Number.isNaN(rowTime(r)))
    .slice()
    .sort((a, b) => rowTime(a) - rowTime(b))
}

/** Format an axis category label for a given range, matching the prototype. */
function labelFor(date, range) {
  if (!date) return ''
  const h = date.getHours()
  if (range === '24h') return String(h).padStart(2, '0') + ':00'
  const h12 = h % 12 || 12
  const md = `${date.getMonth() + 1}/${date.getDate()}`
  return range === '7d' ? `${md} ${h12}${h < 12 ? 'a' : 'p'}` : md
}

/**
 * Slice the row history into the chart series for the selected range.
 * The window is anchored to the latest reading so "last 24h" lines up with the
 * data actually returned. Returns parallel arrays the comfort/pressure/spark
 * charts consume directly.
 */
export function buildSeries(rows, range) {
  const asc = ascending(rows)
  const empty = { cats: [], temp: [], dew: [], feels: [], press: [], hum: [], uv: [], solar: [] }
  if (!asc.length) return empty
  const hours = RANGE_HOURS[range] || 24
  const latest = rowTime(asc[asc.length - 1])
  const cutoff = latest - hours * 3600_000
  const win = asc.filter((r) => rowTime(r) >= cutoff)
  const num = (v) => (v == null || v === '' || Number.isNaN(+v) ? null : +v)
  return {
    cats: win.map((r) => labelFor(rowLabelDate(r), range)),
    temp: win.map((r) => num(r.tempf)),
    dew: win.map((r) => num(r.dewPoint)),
    feels: win.map((r) => num(r.feelsLike)),
    press: win.map((r) => num(r.baromrelin)),
    hum: win.map((r) => num(r.humidity)),
    uv: win.map((r) => num(r.uv)),
    solar: win.map((r) => num(r.solarradiation)),
  }
}

/**
 * Barometric forecast from the slope of pressure over roughly the last 3 hours.
 * Walks back from the latest reading to the first sample ≥3h older.
 */
export function forecast(rows) {
  const steady = { label: 'Steady', sub: 'No major change expected', arrow: '▬', dir: 0 }
  const asc = ascending(rows).filter((r) => r.baromrelin != null && !Number.isNaN(+r.baromrelin))
  if (asc.length < 2) return steady
  const last = asc[asc.length - 1]
  const lastT = rowTime(last)
  let ref = asc[0]
  for (let i = asc.length - 1; i >= 0; i--) {
    if (lastT - rowTime(asc[i]) >= 3 * 3600_000) {
      ref = asc[i]
      break
    }
  }
  const delta = +last.baromrelin - +ref.baromrelin
  if (delta > 0.04) return { label: 'Rising fast', sub: 'Clearing — fair & sunny ahead', arrow: '▲', dir: 1 }
  if (delta > 0.008) return { label: 'Rising', sub: 'Fair conditions holding', arrow: '▲', dir: 1 }
  if (delta < -0.04) return { label: 'Falling fast', sub: 'Storms likely within hours', arrow: '▼', dir: -1 }
  if (delta < -0.008) return { label: 'Falling', sub: 'Unsettled — watch for showers', arrow: '▼', dir: -1 }
  return steady
}

/**
 * Wind rose matrix over the last 7 days: 16 directions × 4 speed buckets
 * (0–2 / 2–5 / 5–10 / 10+ mph). Calm readings (<0.3 mph) are skipped.
 */
export function windRose(rows) {
  const asc = ascending(rows)
  const rose = DIRS.map(() => [0, 0, 0, 0])
  if (!asc.length) return { rose, dirs: DIRS }
  const latest = rowTime(asc[asc.length - 1])
  const cutoff = latest - 168 * 3600_000
  const buckets = [2, 5, 10, Infinity]
  for (const r of asc) {
    if (rowTime(r) < cutoff) continue
    const w = +r.windspeedmph
    const dir = +r.winddir
    if (Number.isNaN(w) || Number.isNaN(dir) || w < 0.3) continue
    const di = Math.round(dir / 22.5) % 16
    let bi = buckets.findIndex((b) => w < b)
    if (bi < 0) bi = 3
    rose[di][bi]++
  }
  return { rose, dirs: DIRS }
}

/**
 * Reconstruct individual lightning strikes from the row history. The schema only
 * stores the *latest* strike per reading (lightning_distance + lightning_time),
 * but those change as new strikes are detected — so each distinct lightning_time
 * across the fetched window is one real strike. This populates the proximity
 * histogram with genuine data and needs no backend change (see handoff data note).
 */
export function deriveStrikes(rows) {
  const asc = ascending(rows)
  const strikes = []
  let seen = null
  for (const r of asc) {
    const time = r.lightning_time ? Date.parse(r.lightning_time) : NaN
    const dist = +r.lightning_distance
    if (Number.isNaN(time) || Number.isNaN(dist)) continue
    if (time !== seen) {
      strikes.push({ time, distanceMi: dist })
      seen = time
    }
  }
  return strikes
}

/** Rolling rain totals (in) from the latest row, hourly → yearly. */
export function rainAccumulation(latest) {
  const n = (v) => (v == null || Number.isNaN(+v) ? 0 : +v)
  return {
    cats: ['Hourly', 'Event', 'Daily', 'Weekly', 'Monthly', 'Yearly'],
    vals: [
      n(latest?.hourlyrainin),
      n(latest?.eventrainin),
      n(latest?.dailyrainin),
      n(latest?.weeklyrainin),
      n(latest?.monthlyrainin),
      n(latest?.yearlyrainin),
    ],
  }
}

export { DIRS, RANGE_HOURS }

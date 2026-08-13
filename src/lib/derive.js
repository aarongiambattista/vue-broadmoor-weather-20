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
  return NaN
}

/** Best display Date for a row in local time zone from the true UTC timestamp. */
export function rowLabelDate(row) {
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

const CST_TZ = 'America/Chicago'

/** Extract date & time parts explicitly in US Central Time (America/Chicago). */
export function getCstParts(timestamp) {
  if (timestamp == null || Number.isNaN(+timestamp)) return null
  const d = new Date(+timestamp)
  if (Number.isNaN(d.getTime())) return null

  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: CST_TZ,
      hour: 'numeric',
      minute: 'numeric',
      hourCycle: 'h23',
      month: 'numeric',
      day: 'numeric',
      weekday: 'short',
    })
    const parts = {}
    for (const { type, value } of formatter.formatToParts(d)) {
      parts[type] = value
    }
    const h24 = parseInt(parts.hour, 10) % 24
    const h12 = h24 % 12 || 12
    const ampm = h24 >= 12 ? 'PM' : 'AM'
    const ap = h24 >= 12 ? 'p' : 'a'
    const min = (parts.minute || '00').padStart(2, '0')
    const month = parts.month
    const day = parts.day
    const weekday = parts.weekday

    return {
      h24,
      h12,
      ampm,
      ap,
      min,
      month,
      day,
      weekday,
      hh00: `${String(h24).padStart(2, '0')}:00`,
      time12: `${h12}:${min} ${ampm}`,
      md: `${month}/${day}`,
      mdHour: `${month}/${day} ${h12}${ap}`,
      strikeFmt: `${weekday} ${h12}:${min} ${ampm}`,
    }
  } catch {
    let h = d.getHours()
    const h12 = h % 12 || 12
    const min = String(d.getMinutes()).padStart(2, '0')
    const ampm = h >= 12 ? 'PM' : 'AM'
    const ap = h >= 12 ? 'p' : 'a'
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    return {
      h24: h,
      h12,
      ampm,
      ap,
      min,
      month: String(d.getMonth() + 1),
      day: String(d.getDate()),
      weekday: days[d.getDay()],
      hh00: `${String(h).padStart(2, '0')}:00`,
      time12: `${h12}:${min} ${ampm}`,
      md: `${d.getMonth() + 1}/${d.getDate()}`,
      mdHour: `${d.getMonth() + 1}/${d.getDate()} ${h12}${ap}`,
      strikeFmt: `${days[d.getDay()]} ${h12}:${min} ${ampm}`,
    }
  }
}

/** Format an axis category label for a given range in Central Time (CST/CDT). */
function labelFor(timestamp, range) {
  const p = getCstParts(timestamp)
  if (!p) return ''
  if (range === '24h') return p.hh00
  return range === '7d' ? p.mdHour : p.md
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
    cats: win.map((r) => labelFor(rowTime(r), range)),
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
    const time =
      r.lightning_time != null && !Number.isNaN(+r.lightning_time)
        ? +r.lightning_time
        : r.lightning_time
          ? Date.parse(r.lightning_time)
          : NaN
    const dist = +r.lightning_distance
    if (Number.isNaN(time) || Number.isNaN(dist)) continue
    if (time !== seen) {
      strikes.push({ time, distanceMi: dist })
      seen = time
    }
  }
  return strikes
}

/**
 * Potential precipitation forecast in the next hour.
 * Combines relative humidity, dew point depression, 3-hour pressure tendency,
 * active rain rate, and lightning proximity into a probability (%) and estimated accumulation range (in).
 */
export function derivePotentialPrecipitation(latest, forecastInfo) {
  if (!latest || latest.tempf == null) {
    return {
      chance: 0,
      chanceFormatted: '--',
      amount: '--',
      intensity: 'Unknown',
      description: 'Insufficient data',
      levelClass: 'precip-none',
      icon: '☁️',
      factors: [],
    }
  }

  const temp = +latest.tempf
  const hum = +latest.humidity || 0
  const dew = +latest.dewPoint || 0
  const depression = Math.max(0, temp - dew)
  const hourlyRain = +latest.hourlyrainin || 0
  const lightHour = +latest.lightning_hour || 0
  const lightDist = latest.lightning_distance != null ? +latest.lightning_distance : null

  let chance = 0
  const factors = []

  // 1. Humidity & Dew Point Depression baseline
  if (depression <= 2 && hum >= 90) {
    chance += 50
    factors.push('High humidity / saturated air')
  } else if (depression <= 4 && hum >= 80) {
    chance += 35
    factors.push('Humid / near saturation')
  } else if (depression <= 8 && hum >= 70) {
    chance += 20
  } else if (hum >= 60) {
    chance += 10
  } else if (hum < 40) {
    chance -= 10
  }

  // 2. Pressure trend
  if (forecastInfo?.label === 'Falling fast') {
    chance += 35
    factors.push('Rapid pressure drop')
  } else if (forecastInfo?.label === 'Falling') {
    chance += 18
    factors.push('Falling pressure')
  } else if (forecastInfo?.label === 'Rising fast') {
    chance -= 25
  } else if (forecastInfo?.label === 'Rising') {
    chance -= 10
  }

  // 3. Lightning activity
  if (lightHour > 0 || (lightDist != null && lightDist <= 15)) {
    chance += 25
    factors.push('Nearby lightning activity')
  } else if (lightDist != null && lightDist <= 30) {
    chance += 10
  }

  // 4. Current / Recent Rain
  if (hourlyRain > 0) {
    chance = Math.max(chance + 30, 80)
    factors.push('Active rain detected')
  }

  // Clamp chance between 0 and 95%
  chance = Math.min(Math.max(Math.round(chance / 5) * 5, 0), 95)

  // Determine amount, intensity, and description
  let amount = '0.00"'
  let intensity = 'None'
  let description = 'No rain expected'
  let levelClass = 'precip-none'
  let icon = '☀️'

  if (chance >= 80) {
    if (lightHour > 0 || forecastInfo?.label === 'Falling fast' || hourlyRain >= 0.2) {
      amount = '0.25" – 0.75"+'
      intensity = 'Heavy Rain / T-Storms'
      description = 'High likelihood of heavy downpours'
      levelClass = 'precip-high'
      icon = '⛈️'
    } else {
      amount = '0.15" – 0.40"'
      intensity = 'Likely Rain'
      description = 'Steady precipitation expected'
      levelClass = 'precip-mod-high'
      icon = '🌧️'
    }
  } else if (chance >= 50) {
    amount = '0.05" – 0.20"'
    intensity = 'Showers Likely'
    description = 'Scattered rain showers probable'
    levelClass = 'precip-mod'
    icon = '🌧️'
  } else if (chance >= 25) {
    amount = '< 0.05"'
    intensity = 'Slight Chance'
    description = 'Isolated sprinkles or brief shower possible'
    levelClass = 'precip-low'
    icon = '🌦️'
  } else {
    amount = '0.00"'
    intensity = 'Unlikely'
    description = 'Precipitation unlikely in the next hour'
    levelClass = 'precip-none'
    icon = hum > 70 ? '⛅' : '☀️'
  }

  return {
    chance,
    chanceFormatted: `${chance}%`,
    amount,
    intensity,
    description,
    levelClass,
    icon,
    factors,
  }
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



/**
 * ECharts color maps for both themes. CSS variables recolor the DOM on a theme
 * flip, but canvas charts can't read CSS vars — so each chart pulls its palette
 * from here and re-renders. Values mirror the prototype's themeColors() exactly.
 */
export function themeColors(theme) {
  return theme === 'aurora'
    ? {
        text: '#5b6577',
        axis: '#aeb6c6',
        grid: 'rgba(22,32,52,.06)',
        split: 'rgba(22,32,52,.05)',
        tipBg: '#ffffff',
        tipText: '#1b2435',
        tipBorder: 'rgba(22,32,52,.1)',
        temp: '#ff6b5d',
        dew: '#2bb3c9',
        press: '#ff9f43',
        wind: ['#cfeee8', '#7bd6c8', '#21b9a4', '#0c7d70'],
        solar: '#f5b50a',
        uv: '#a45cff',
        rain: '#5b8cff',
      }
    : {
        text: '#9fb0c8',
        axis: '#5a6678',
        grid: 'rgba(255,255,255,.05)',
        split: 'rgba(255,255,255,.05)',
        tipBg: '#11161d',
        tipText: '#e6edf5',
        tipBorder: 'rgba(255,255,255,.12)',
        temp: '#ff7a6b',
        dew: '#4fd6ee',
        press: '#ffb35c',
        wind: ['#1d4f48', '#2a8a7c', '#31cdb5', '#67e9d5'],
        solar: '#ffd24a',
        uv: '#b47bff',
        rain: '#6f9bff',
      }
}

/** Shared tooltip styling for every chart, themed. */
export function tooltipStyle(c) {
  return {
    backgroundColor: c.tipBg,
    borderColor: c.tipBorder,
    borderWidth: 1,
    textStyle: { color: c.tipText, fontFamily: 'Manrope', fontSize: 12 },
    extraCssText: 'border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.12);padding:9px 12px;',
  }
}

/** Lightning distance bands — risk colors are theme-independent by design. */
export const LIGHTNING_BANDS = [
  { label: '0–2 mi', risk: 'Overhead', lo: 0, hi: 2, color: '#ff3b3b' },
  { label: '2–5 mi', risk: 'Very close', lo: 2, hi: 5, color: '#ff7a3b' },
  { label: '5–10 mi', risk: 'Close', lo: 5, hi: 10, color: '#ffa83b' },
  { label: '10–15 mi', risk: 'Nearby', lo: 10, hi: 15, color: '#f5c20a' },
  { label: '15+ mi', risk: 'Distant', lo: 15, hi: Infinity, color: '#8b94a7' },
]
export const LIGHTNING_BAND_MIDS = [1, 3.5, 7.5, 12.5, 18]

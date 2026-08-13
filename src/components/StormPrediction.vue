<script setup>
/**
 * StormPrediction — alert block using 3-hour pressure tendency 
 * and next-hour potential precipitation forecast.
 */
import { computed } from 'vue'
import { useWeather } from '@/composables/useWeather'

const { forecastInfo, potentialPrecip } = useWeather()

const prediction = computed(() => {
  const f = forecastInfo.value
  
  if (f.label === 'Falling fast') {
    return {
      level: 'High Alert',
      message: f.sub,
      icon: '⛈️',
      color: 'var(--text)',
      bgClass: 'alert-high',
      iconBg: 'rgba(239, 68, 68, 0.2)',
    }
  } else if (f.label === 'Falling') {
    return {
      level: 'Watch',
      message: f.sub,
      icon: '🌧️',
      color: 'var(--text)',
      bgClass: 'alert-warn',
      iconBg: 'rgba(245, 158, 11, 0.2)',
    }
  } else if (f.dir === 1) {
    return {
      level: 'Clear',
      message: f.sub,
      icon: '☀️',
      color: 'var(--text)',
      bgClass: 'alert-good',
      iconBg: 'rgba(16, 185, 129, 0.2)',
    }
  }
  
  return {
    level: 'Steady',
    message: f.sub,
    icon: '☁️',
    color: 'var(--text)',
    bgClass: 'alert-steady',
    iconBg: 'rgba(107, 114, 128, 0.2)',
  }
})
</script>

<template>
  <section class="storm-panel">
    <header class="sp-head">
      <div>
        <div class="sp-title">STORM & PRECIPITATION</div>
        <div class="sp-sub">Pressure shift & next-hour rain forecast</div>
      </div>
    </header>

    <div class="sp-body">
      <div class="sp-summary">
        <div class="prediction-card" :class="prediction.bgClass">
          <div class="icon" :style="{ background: prediction.iconBg }">{{ prediction.icon }}</div>
          <div class="details">
            <div class="level">{{ prediction.level }}</div>
            <div class="message">{{ prediction.message }}</div>
          </div>
        </div>

        <div class="stat-grid">
          <div class="stat">
            <div class="stat-val" :class="potentialPrecip.levelClass">
              {{ potentialPrecip.chanceFormatted }}
            </div>
            <div class="stat-label">CHANCE (NEXT 1 HR)</div>
            <div class="stat-sub">{{ potentialPrecip.intensity }}</div>
          </div>
          <div class="stat">
            <div class="stat-val precip-amt">
              {{ potentialPrecip.amount }}
            </div>
            <div class="stat-label">POTENTIAL PRECIP (1 HR)</div>
            <div class="stat-sub">{{ potentialPrecip.description }}</div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.storm-panel {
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
.sp-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}
.sp-title {
  font-size: 13px;
  font-weight: 800;
  color: var(--text);
  letter-spacing: 0.02em;
}
.sp-sub {
  font-size: 11.5px;
  color: var(--muted);
  font-weight: 600;
  margin-top: 2px;
}
.sp-body {
  display: flex;
  gap: 18px;
  flex-wrap: wrap;
  align-items: stretch;
  flex: 1;
}
.sp-summary {
  flex: 1 1 240px;
  display: flex;
  flex-direction: column;
  gap: 11px;
  justify-content: center;
}
.prediction-card {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 14px 16px;
  border-radius: 15px;
  border: 1px solid var(--border);
  transition: all 0.3s ease;
}
.prediction-card.alert-high {
  background: linear-gradient(135deg, rgba(239, 68, 68, 0.12), rgba(220, 38, 38, 0.05));
  border-color: rgba(239, 68, 68, 0.3);
}
.prediction-card.alert-warn {
  background: linear-gradient(135deg, rgba(245, 158, 11, 0.12), rgba(217, 119, 6, 0.05));
  border-color: rgba(245, 158, 11, 0.3);
}
.prediction-card.alert-good {
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.12), rgba(5, 150, 105, 0.05));
}
.prediction-card.alert-steady {
  background: linear-gradient(135deg, rgba(107, 114, 128, 0.08), rgba(75, 85, 99, 0.05));
}
.icon {
  width: 44px;
  height: 44px;
  border-radius: 13px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 23px;
  flex-shrink: 0;
}
.level {
  font-size: 10.5px;
  letter-spacing: 0.12em;
  font-weight: 800;
  text-transform: uppercase;
  margin-bottom: 2px;
  color: var(--muted);
}
.prediction-card.alert-high .level { color: #ef4444; }
.prediction-card.alert-warn .level { color: #f59e0b; }
.prediction-card.alert-good .level { color: #10b981; }

.message {
  font-size: 15px;
  font-weight: 700;
  color: var(--text);
  line-height: 1.2;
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
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.stat-val {
  font-family: 'JetBrains Mono', monospace;
  font-size: 21px;
  font-weight: 600;
  color: var(--text);
  line-height: 1.1;
}
.stat-val.precip-high {
  color: #ef4444;
}
.stat-val.precip-mod-high {
  color: #f97316;
}
.stat-val.precip-mod {
  color: var(--c-rain, #38bdf8);
}
.stat-val.precip-low {
  color: #f59e0b;
}
.stat-val.precip-none {
  color: var(--muted);
}
.stat-val.precip-amt {
  font-size: 18px;
  color: var(--c-rain, #38bdf8);
}
.stat-label {
  font-size: 10px;
  letter-spacing: 0.08em;
  color: var(--muted);
  font-weight: 700;
  margin-top: 4px;
}
.stat-sub {
  font-size: 10.5px;
  color: var(--faint);
  font-weight: 600;
  margin-top: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>


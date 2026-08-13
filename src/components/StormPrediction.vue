<script setup>
/**
 * StormPrediction — simple alert block using the 3-hour pressure tendency 
 * to forecast upcoming storms or unsettled weather.
 */
import { computed } from 'vue'
import { useWeather } from '@/composables/useWeather'

const { forecastInfo } = useWeather()

const prediction = computed(() => {
  const f = forecastInfo.value
  
  if (f.label === 'Falling fast') {
    return {
      level: 'High Alert',
      message: f.sub,
      icon: '⛈️',
      color: 'var(--text)',
      bgClass: 'alert-high',
      iconBg: 'rgba(239, 68, 68, 0.2)'
    }
  } else if (f.label === 'Falling') {
    return {
      level: 'Watch',
      message: f.sub,
      icon: '🌧️',
      color: 'var(--text)',
      bgClass: 'alert-warn',
      iconBg: 'rgba(245, 158, 11, 0.2)'
    }
  } else if (f.dir === 1) {
    return {
      level: 'Clear',
      message: f.sub,
      icon: '☀️',
      color: 'var(--text)',
      bgClass: 'alert-good',
      iconBg: 'rgba(16, 185, 129, 0.2)'
    }
  }
  
  return {
    level: 'Steady',
    message: f.sub,
    icon: '☁️',
    color: 'var(--text)',
    bgClass: 'alert-steady',
    iconBg: 'rgba(107, 114, 128, 0.2)'
  }
})
</script>

<template>
  <section class="storm-panel">
    <header class="sp-head">
      <div>
        <div class="sp-title">STORM PREDICTION</div>
        <div class="sp-sub">Based on 3-hour pressure shift</div>
      </div>
    </header>

    <div class="sp-body">
      <div class="prediction-card" :class="prediction.bgClass">
        <div class="icon" :style="{ background: prediction.iconBg }">{{ prediction.icon }}</div>
        <div class="details">
          <div class="level">{{ prediction.level }}</div>
          <div class="message">{{ prediction.message }}</div>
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
  margin-bottom: 24px;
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
  flex-direction: column;
  flex: 1;
  justify-content: center;
}
.prediction-card {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 22px 20px;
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
  width: 52px;
  height: 52px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  flex-shrink: 0;
}
.level {
  font-size: 11px;
  letter-spacing: 0.12em;
  font-weight: 800;
  text-transform: uppercase;
  margin-bottom: 4px;
  color: var(--muted);
}
.prediction-card.alert-high .level { color: #ef4444; }
.prediction-card.alert-warn .level { color: #f59e0b; }
.prediction-card.alert-good .level { color: #10b981; }

.message {
  font-size: 16px;
  font-weight: 700;
  color: var(--text);
  line-height: 1.3;
}
</style>

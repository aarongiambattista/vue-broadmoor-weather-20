<script setup>
import { computed } from 'vue'
import { usePushNotifications } from '@/composables/usePushNotifications'

defineProps({
  show: { type: Boolean, default: false }
})

const emit = defineEmits(['close'])

const {
  isSupported,
  isSubscribed,
  permission,
  loading,
  error,
  preferences,
  subscribe,
  unsubscribe,
  updatePreferences,
  sendTestNotification,
} = usePushNotifications()

const statusText = computed(() => {
  if (!isSupported.value) return 'Not supported in this browser'
  if (permission.value === 'denied') return 'Blocked by browser permissions'
  if (isSubscribed.value) return 'Active · Receiving live alerts'
  return 'Inactive · Click Enable below'
})

const statusClass = computed(() => {
  if (!isSupported.value || permission.value === 'denied') return 'status-error'
  if (isSubscribed.value) return 'status-active'
  return 'status-inactive'
})

async function onToggleMain() {
  if (isSubscribed.value) {
    await unsubscribe()
  } else {
    await subscribe()
  }
}

async function onTogglePref(type) {
  if (type === 'rain') {
    preferences.rainAlerts = !preferences.rainAlerts
  } else if (type === 'lightning') {
    preferences.lightningAlerts = !preferences.lightningAlerts
  }
  await updatePreferences()
}

async function onSendTest() {
  await sendTestNotification()
}
</script>

<template>
  <div v-if="show" class="modal-overlay" @click.self="emit('close')">
    <div class="modal-card">
      <!-- Header -->
      <div class="modal-header">
        <div class="header-title-block">
          <div class="icon-wrap">⚡</div>
          <div>
            <h3 class="modal-title">Storm & Rain Alerts</h3>
            <p class="modal-subtitle">Real-time severe weather push notifications</p>
          </div>
        </div>
        <button class="close-btn" @click="emit('close')" aria-label="Close modal">✕</button>
      </div>

      <!-- Status Banner -->
      <div class="status-banner" :class="statusClass">
        <span class="status-indicator"></span>
        <span class="status-label">{{ statusText }}</span>
      </div>

      <!-- Error Message -->
      <div v-if="error" class="error-box">
        ⚠️ {{ error }}
      </div>

      <!-- Body Controls -->
      <div class="modal-body">
        <!-- Main Master Toggle -->
        <div class="toggle-row primary-row">
          <div class="toggle-info">
            <span class="toggle-title">Push Notifications</span>
            <span class="toggle-desc">Receive alerts on this device even when the browser is closed.</span>
          </div>
          <button
            class="switch-btn"
            :class="{ active: isSubscribed, loading: loading }"
            :disabled="!isSupported || permission === 'denied' || loading"
            @click="onToggleMain"
          >
            <span class="switch-knob"></span>
          </button>
        </div>

        <!-- Alert Categories -->
        <div class="category-list" :class="{ disabled: !isSubscribed }">
          <!-- Thunderstorm -->
          <div class="toggle-row">
            <div class="category-icon">⚡</div>
            <div class="toggle-info">
              <span class="toggle-title">Thunderstorms & Lightning</span>
              <span class="toggle-desc">Triggered when lightning is detected within 10 miles.</span>
            </div>
            <input
              type="checkbox"
              class="checkbox"
              :checked="preferences.lightningAlerts"
              :disabled="!isSubscribed || loading"
              @change="onTogglePref('lightning')"
            />
          </div>

          <!-- Heavy Rain -->
          <div class="toggle-row">
            <div class="category-icon">🌧️</div>
            <div class="toggle-info">
              <span class="toggle-title">Heavy Rainstorms</span>
              <span class="toggle-desc">Triggered when rain rate exceeds 1.50 in/hr.</span>
            </div>
            <input
              type="checkbox"
              class="checkbox"
              :checked="preferences.rainAlerts"
              :disabled="!isSubscribed || loading"
              @change="onTogglePref('rain')"
            />
          </div>
        </div>

        <!-- Smart Cooldown Notice -->
        <div class="cooldown-notice">
          <span class="notice-icon">ℹ️</span>
          <span><strong>Anti-Spam Cooldown:</strong> 45-minute buffer between repeated alerts during ongoing storms.</span>
        </div>
      </div>

      <!-- Footer Actions -->
      <div class="modal-footer">
        <button
          v-if="isSubscribed"
          class="test-btn"
          :disabled="loading"
          @click="onSendTest"
        >
          🔔 Send Test Push Alert
        </button>
        <button class="done-btn" @click="emit('close')">Done</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.65);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 16px;
  animation: fadeIn 0.2s ease-out;
}

.modal-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 20px;
  max-width: 480px;
  width: 100%;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  animation: slideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px 16px;
  border-bottom: 1px solid var(--border);
}

.header-title-block {
  display: flex;
  align-items: center;
  gap: 12px;
}

.icon-wrap {
  font-size: 24px;
  background: rgba(255, 204, 0, 0.12);
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-title {
  margin: 0;
  font-size: 18px;
  font-weight: 800;
  color: var(--text);
  letter-spacing: -0.01em;
}

.modal-subtitle {
  margin: 2px 0 0;
  font-size: 12px;
  color: var(--muted);
}

.close-btn {
  background: none;
  border: none;
  color: var(--muted);
  font-size: 18px;
  cursor: pointer;
  padding: 6px;
  border-radius: 8px;
  transition: color 0.15s;
}

.close-btn:hover {
  color: var(--text);
}

.status-banner {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 24px;
  font-size: 12px;
  font-weight: 600;
  border-bottom: 1px solid var(--border);
}

.status-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.status-active {
  background: rgba(22, 192, 137, 0.1);
  color: #16c089;
}
.status-active .status-indicator {
  background: #16c089;
  box-shadow: 0 0 8px #16c089;
}

.status-inactive {
  background: rgba(140, 150, 165, 0.1);
  color: var(--muted);
}
.status-inactive .status-indicator {
  background: var(--muted);
}

.status-error {
  background: rgba(239, 68, 68, 0.1);
  color: #ef4444;
}
.status-error .status-indicator {
  background: #ef4444;
}

.error-box {
  margin: 14px 24px 0;
  padding: 10px 14px;
  background: rgba(239, 68, 68, 0.15);
  border: 1px solid rgba(239, 68, 68, 0.3);
  border-radius: 10px;
  font-size: 12px;
  color: #f87171;
}

.modal-body {
  padding: 20px 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}

.primary-row {
  padding-bottom: 14px;
  border-bottom: 1px solid var(--border);
}

.category-icon {
  font-size: 20px;
  width: 32px;
  text-align: center;
}

.toggle-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.toggle-title {
  font-size: 14px;
  font-weight: 700;
  color: var(--text);
}

.toggle-desc {
  font-size: 11.5px;
  color: var(--muted);
  line-height: 1.35;
}

.category-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
  transition: opacity 0.2s ease;
}

.category-list.disabled {
  opacity: 0.4;
  pointer-events: none;
}

/* iOS-style toggle switch */
.switch-btn {
  width: 48px;
  height: 28px;
  border-radius: 14px;
  background: var(--border);
  border: none;
  cursor: pointer;
  position: relative;
  transition: background 0.2s ease;
  flex-shrink: 0;
}

.switch-btn.active {
  background: #16c089;
}

.switch-knob {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: #ffffff;
  position: absolute;
  top: 3px;
  left: 3px;
  transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.25);
}

.switch-btn.active .switch-knob {
  transform: translateX(20px);
}

.checkbox {
  width: 18px;
  height: 18px;
  accent-color: #16c089;
  cursor: pointer;
}

.cooldown-notice {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 10px 14px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px dashed var(--border);
  border-radius: 10px;
  font-size: 11px;
  color: var(--muted);
  line-height: 1.4;
}

.modal-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  padding: 14px 24px 20px;
  border-top: 1px solid var(--border);
}

.test-btn {
  padding: 8px 14px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 10px;
  color: var(--text);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s;
}

.test-btn:hover:not(:disabled) {
  background: var(--border);
}

.done-btn {
  padding: 8px 20px;
  background: #16c089;
  border: none;
  border-radius: 10px;
  color: #ffffff;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
  transition: opacity 0.15s;
}

.done-btn:hover {
  opacity: 0.9;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideUp {
  from { transform: translateY(12px) scale(0.97); opacity: 0; }
  to { transform: translateY(0) scale(1); opacity: 1; }
}
</style>

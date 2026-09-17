import { ref, reactive } from 'vue'

const API_BASE = import.meta.env.VITE_API_BASE || 'https://broadmoorapi.azurewebsites.net'

const isSupported = ref(
  typeof window !== 'undefined' &&
  'serviceWorker' in navigator &&
  'PushManager' in window &&
  'Notification' in window
)

const isSubscribed = ref(false)
const permission = ref(typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'default')
const loading = ref(false)
const error = ref(null)

const preferences = reactive({
  rainAlerts: localStorage.getItem('bw-alert-rain') !== 'false',
  lightningAlerts: localStorage.getItem('bw-alert-lightning') !== 'false',
})

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const rawData = window.atob(base64)
  const outputArray = new Uint8Array(rawData.length)
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i)
  }
  return outputArray
}

async function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return null
  try {
    return await navigator.serviceWorker.register('/sw.js', { scope: '/' })
  } catch (err) {
    console.error('Service worker registration failed:', err)
    return null
  }
}

async function checkSubscription() {
  if (!isSupported.value) return
  try {
    permission.value = Notification.permission
    const reg = await navigator.serviceWorker.ready
    const sub = await reg.pushManager.getSubscription()
    isSubscribed.value = !!sub
  } catch (err) {
    console.warn('Failed to check push subscription status:', err)
    isSubscribed.value = false
  }
}

async function subscribe() {
  if (!isSupported.value) {
    error.value = 'Push notifications are not supported on this browser or platform.'
    return false
  }

  loading.value = true
  error.value = null

  try {
    // 1. Request browser permission
    const permResult = await Notification.requestPermission()
    permission.value = permResult
    if (permResult !== 'granted') {
      throw new Error('Notification permission was not granted.')
    }

    // 2. Fetch VAPID public key
    const res = await fetch(`${API_BASE}/api/PushPublicKey`)
    if (!res.ok) throw new Error('Failed to retrieve push server key.')
    const { publicKey } = await res.json()
    if (!publicKey) throw new Error('VAPID public key is missing on the server.')

    // 3. Register service worker and subscribe
    const reg = await navigator.serviceWorker.ready
    let sub = await reg.pushManager.getSubscription()

    if (!sub) {
      const convertedKey = urlBase64ToUint8Array(publicKey)
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: convertedKey
      })
    }

    // 4. Send subscription to backend
    const subJson = sub.toJSON()
    const syncRes = await fetch(`${API_BASE}/api/PushSubscribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subscription: subJson,
        preferences: {
          rainAlerts: preferences.rainAlerts,
          lightningAlerts: preferences.lightningAlerts
        }
      })
    })

    if (!syncRes.ok) throw new Error('Failed to register subscription with server.')

    isSubscribed.value = true
    return true
  } catch (err) {
    console.error('Subscription error:', err)
    error.value = err?.message || 'Could not enable push notifications'
    return false
  } finally {
    loading.value = false
  }
}

async function unsubscribe() {
  if (!isSupported.value) return false
  loading.value = true
  error.value = null

  try {
    const reg = await navigator.serviceWorker.ready
    const sub = await reg.pushManager.getSubscription()

    if (sub) {
      const endpoint = sub.endpoint
      await sub.unsubscribe()

      // Notify backend
      try {
        await fetch(`${API_BASE}/api/PushUnsubscribe`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ endpoint })
        })
      } catch (e) {
        console.warn('Backend unsubscribe notice failed:', e)
      }
    }

    isSubscribed.value = false
    return true
  } catch (err) {
    console.error('Unsubscribe error:', err)
    error.value = err?.message || 'Could not disable push notifications'
    return false
  } finally {
    loading.value = false
  }
}

async function updatePreferences() {
  localStorage.setItem('bw-alert-rain', preferences.rainAlerts)
  localStorage.setItem('bw-alert-lightning', preferences.lightningAlerts)

  if (isSubscribed.value) {
    // Re-sync with backend
    await subscribe()
  }
}

async function sendTestNotification() {
  loading.value = true
  error.value = null
  try {
    const res = await fetch(`${API_BASE}/api/TestPushAlert`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: '⚡ Broadmoor Weather Alert Test',
        message: 'Push notification test successful! Thunderstorm & heavy rain alerts are active.'
      })
    })
    if (!res.ok) throw new Error('Failed to dispatch test notification.')
    const result = await res.json()
    return result
  } catch (err) {
    error.value = err?.message || 'Test dispatch failed'
    return null
  } finally {
    loading.value = false
  }
}

export function usePushNotifications() {
  return {
    isSupported,
    isSubscribed,
    permission,
    loading,
    error,
    preferences,
    registerServiceWorker,
    checkSubscription,
    subscribe,
    unsubscribe,
    updatePreferences,
    sendTestNotification,
  }
}

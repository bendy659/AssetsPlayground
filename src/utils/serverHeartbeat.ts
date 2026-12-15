/**
 * Lightweight dev-server heartbeat so `start-playground.bat` can automatically
 * stop Vite shortly after the last Playground browser tab is closed,
 * while surviving normal page reloads (F5) and multiple open tabs.
 */
export function startDevServerHeartbeat(): void {
  if (!import.meta.env.DEV) return

  const storageKey = 'asset-playground-tab-id'
  let tabId = sessionStorage.getItem(storageKey)
  if (!tabId) {
    tabId = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
    sessionStorage.setItem(storageKey, tabId)
  }

  const heartbeatUrl = `/__playground/heartbeat?tab=${encodeURIComponent(tabId)}`
  const closingUrl = `/__playground/closing?tab=${encodeURIComponent(tabId)}`

  const sendPing = () => {
    fetch(heartbeatUrl, { method: 'POST', keepalive: true }).catch(() => {
      // Server may not be running with auto-shutdown enabled or was stopped
    })
  }

  sendPing()
  const intervalId = window.setInterval(sendPing, 2000)

  let sentClose = false
  const notifyClosing = () => {
    if (sentClose) return
    sentClose = true
    window.clearInterval(intervalId)
    if (navigator.sendBeacon) {
      navigator.sendBeacon(closingUrl)
    } else {
      fetch(closingUrl, { method: 'POST', keepalive: true }).catch(() => {})
    }
  }

  window.addEventListener('pagehide', notifyClosing)
  window.addEventListener('beforeunload', notifyClosing)
}

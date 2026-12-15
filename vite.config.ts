import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

function playgroundAutoShutdownPlugin(): Plugin {
  return {
    name: 'playground-auto-shutdown',
    configureServer(server) {
      const autoShutdownEnabled = process.env.PLAYGROUND_AUTO_SHUTDOWN === '1'
      const activeTabs = new Map<string, number>()
      let hasEverConnected = false
      let shutdownTimer: ReturnType<typeof setTimeout> | null = null

      const cancelShutdown = () => {
        if (shutdownTimer) {
          clearTimeout(shutdownTimer)
          shutdownTimer = null
        }
      }

      const scheduleShutdown = (delayMs: number) => {
        if (!autoShutdownEnabled) return
        cancelShutdown()
        shutdownTimer = setTimeout(() => {
          const now = Date.now()
          for (const [id, lastSeen] of activeTabs.entries()) {
            if (now - lastSeen > 9000) activeTabs.delete(id)
          }
          if (activeTabs.size === 0) {
            console.log('\n[Asset Playground] Все вкладки закрыты — останавливаю локальный сервер...')
            void server.close().finally(() => process.exit(0))
          }
        }, delayMs)
      }

      const sweepInterval = autoShutdownEnabled
        ? setInterval(() => {
            if (!hasEverConnected) return
            const now = Date.now()
            for (const [id, lastSeen] of activeTabs.entries()) {
              if (now - lastSeen > 10000) activeTabs.delete(id)
            }
            if (activeTabs.size === 0 && !shutdownTimer) {
              scheduleShutdown(1500)
            }
          }, 3000)
        : null
      sweepInterval?.unref()

      server.httpServer?.once('close', () => {
        if (sweepInterval) clearInterval(sweepInterval)
        cancelShutdown()
      })

      server.middlewares.use((req, res, next) => {
        const url = req.url ?? ''
        if (!url.startsWith('/__playground/')) {
          next()
          return
        }

        const parsed = new URL(url, 'http://127.0.0.1')
        const tabId = parsed.searchParams.get('tab') || 'default'

        if (parsed.pathname === '/__playground/heartbeat') {
          hasEverConnected = true
          activeTabs.set(tabId, Date.now())
          cancelShutdown()
          res.statusCode = 204
          res.end()
          return
        }

        if (parsed.pathname === '/__playground/closing') {
          activeTabs.delete(tabId)
          if (hasEverConnected && activeTabs.size === 0) {
            scheduleShutdown(4000)
          }
          res.statusCode = 204
          res.end()
          return
        }

        next()
      })
    },
  }
}

export default defineConfig({
  base: './',
  plugins: [react(), playgroundAutoShutdownPlugin()],
})

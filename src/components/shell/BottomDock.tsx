import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, ChevronUp, Share2, SlidersHorizontal } from 'lucide-react'
import type { AppTheme, Platform } from '../../types/playground'

export const PLATFORM_LIST: { id: Platform; label: string; color: string }[] = [
  { id: 'modrinth', label: 'Modrinth', color: '#1bd96a' },
  { id: 'curseforge', label: 'CurseForge', color: '#f16436' },
  { id: 'youtube', label: 'YouTube', color: '#ff0033' },
  { id: 'discord', label: 'Discord', color: '#5865f2' },
  { id: 'telegram', label: 'Telegram', color: '#2aabee' },
]

interface BottomDockProps {
  platform: Platform
  theme: AppTheme
  settingsOpen: boolean
  shareOpen?: boolean
  initialPeek?: boolean
  onSelectPlatform: (platform: Platform) => void
  onOpenSettings: () => void
  onOpenShare: () => void
}

const EDGE_TRIGGER_PX = 28
const LEAVE_HIDE_DELAY_MS = 340

export function BottomDock({
  platform,
  theme,
  settingsOpen,
  shareOpen = false,
  initialPeek = false,
  onSelectPlatform,
  onOpenSettings,
  onOpenShare,
}: BottomDockProps) {
  const modalOpen = settingsOpen || shareOpen
  const [dockActive, setDockActive] = useState(false)
  const [dockHovered, setDockHovered] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [peeking, setPeeking] = useState(initialPeek)
  const hideTimerRef = useRef<number | null>(null)
  const dockHoveredRef = useRef(false)
  const menuOpenRef = useRef(false)

  dockHoveredRef.current = dockHovered
  menuOpenRef.current = menuOpen

  useEffect(() => {
    if (!initialPeek) return
    setPeeking(true)
    const id = window.setTimeout(() => setPeeking(false), 2400)
    return () => window.clearTimeout(id)
  }, [initialPeek])

  useEffect(() => {
    if (modalOpen) {
      setMenuOpen(false)
      setDockActive(false)
      setDockHovered(false)
    }
  }, [modalOpen])

  // Passive window mousemove listener triggers dock at bottom edge without occluding any clicks!
  useEffect(() => {
    const clearTimer = () => {
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current)
        hideTimerRef.current = null
      }
    }

    const onMouseMove = (e: MouseEvent) => {
      if (modalOpen) return
      const distFromBottom = window.innerHeight - e.clientY
      if (distFromBottom <= EDGE_TRIGGER_PX) {
        clearTimer()
        setDockActive(true)
      } else if (!dockHoveredRef.current && !menuOpenRef.current && distFromBottom > 96) {
        if (hideTimerRef.current === null) {
          hideTimerRef.current = window.setTimeout(() => {
            hideTimerRef.current = null
            if (!dockHoveredRef.current && !menuOpenRef.current) {
              setDockActive(false)
            }
          }, LEAVE_HIDE_DELAY_MS)
        }
      }
    }

    const onMouseLeaveWindow = () => {
      clearTimer()
      if (!menuOpenRef.current) {
        setDockActive(false)
        setDockHovered(false)
      }
    }

    window.addEventListener('mousemove', onMouseMove, { passive: true })
    document.addEventListener('mouseleave', onMouseLeaveWindow)
    return () => {
      clearTimer()
      window.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('mouseleave', onMouseLeaveWindow)
    }
  }, [modalOpen])

  const handleDockEnter = () => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current)
      hideTimerRef.current = null
    }
    setDockHovered(true)
    setDockActive(true)
  }

  const handleDockLeave = () => {
    setDockHovered(false)
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current)
    }
    hideTimerRef.current = window.setTimeout(() => {
      hideTimerRef.current = null
      if (!dockHoveredRef.current && !menuOpenRef.current) {
        setDockActive(false)
      }
    }, LEAVE_HIDE_DELAY_MS)
  }

  const currentIndex = PLATFORM_LIST.findIndex((p) => p.id === platform)
  const current = PLATFORM_LIST[currentIndex] ?? PLATFORM_LIST[0]

  const goPrev = () => {
    const prevIdx = (currentIndex - 1 + PLATFORM_LIST.length) % PLATFORM_LIST.length
    onSelectPlatform(PLATFORM_LIST[prevIdx].id)
  }

  const goNext = () => {
    const nextIdx = (currentIndex + 1) % PLATFORM_LIST.length
    onSelectPlatform(PLATFORM_LIST[nextIdx].id)
  }

  const visible = (dockActive || dockHovered || menuOpen || peeking) && !modalOpen

  return (
    <div className="bottom-dock-layer" data-ui-theme={theme}>
      {/* Visual bottom-edge chevron hint when dock is hidden (pointer-events: none) */}
      <div className={`bottom-dock-hint${visible ? ' is-hidden' : ''}`} aria-hidden="true">
        <ChevronUp size={15} strokeWidth={2.4} />
      </div>

      {/* Floating Dock */}
      <div
        className={`bottom-dock-wrap${visible ? ' is-visible' : ''}`}
        onMouseEnter={handleDockEnter}
        onMouseLeave={handleDockLeave}
      >
        {menuOpen && (
          <div className="bottom-dock-popover" role="menu" aria-label="Выбрать платформу">
            {PLATFORM_LIST.map((item) => (
              <button
                key={item.id}
                type="button"
                role="menuitem"
                className={`dock-popover-item${item.id === platform ? ' active' : ''}`}
                onClick={() => {
                  onSelectPlatform(item.id)
                  setMenuOpen(false)
                }}
              >
                <span className="dock-dot" style={{ background: item.color }} />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        )}

        <nav className="bottom-dock" aria-label="Навигация по платформам">
          <button
            type="button"
            className="dock-icon-btn"
            onClick={goPrev}
            title="Предыдущая платформа"
            aria-label="Предыдущая платформа"
          >
            <ChevronLeft size={17} />
          </button>

          <button
            type="button"
            className="dock-platform-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            title="Выбрать платформу"
          >
            <span className="dock-dot" style={{ background: current.color }} />
            <span>{current.label}</span>
          </button>

          <button
            type="button"
            className="dock-icon-btn"
            onClick={goNext}
            title="Следующая платформа"
            aria-label="Следующая платформа"
          >
            <ChevronRight size={17} />
          </button>

          <span className="dock-divider" aria-hidden="true" />

          <button
            type="button"
            className="dock-settings-btn"
            onClick={() => {
              setMenuOpen(false)
              onOpenSettings()
            }}
            title="Настройки отображения"
          >
            <SlidersHorizontal size={15} />
            <span>Настройки</span>
          </button>

          <button
            type="button"
            className="dock-share-btn"
            onClick={() => {
              setMenuOpen(false)
              onOpenShare()
            }}
            title="Поделиться ссылкой или файлом"
          >
            <Share2 size={15} />
            <span>Поделиться</span>
          </button>
        </nav>
      </div>
    </div>
  )
}

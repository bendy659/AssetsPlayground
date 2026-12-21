import { useEffect, useRef, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Download,
  Image as ImageIcon,
  Layers,
  Share2,
  SlidersHorizontal,
} from 'lucide-react'
import type { AppTheme, MediaAsset, Platform } from '../../types/playground'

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
  uploadedIcon: MediaAsset | null
  activeBanner: MediaAsset | null
  onSelectPlatform: (platform: Platform) => void
  onOpenSettings: () => void
  onOpenShare: () => void
  onDownloadIcon: () => void
  onDownloadBanner: () => void
  onDownloadAll: () => void
}

const EDGE_TRIGGER_PX = 28
const LEAVE_HIDE_DELAY_MS = 340

export function BottomDock({
  platform,
  theme,
  settingsOpen,
  shareOpen = false,
  initialPeek = false,
  uploadedIcon,
  activeBanner,
  onSelectPlatform,
  onOpenSettings,
  onOpenShare,
  onDownloadIcon,
  onDownloadBanner,
  onDownloadAll,
}: BottomDockProps) {
  const modalOpen = settingsOpen || shareOpen
  const [dockActive, setDockActive] = useState(false)
  const [dockHovered, setDockHovered] = useState(false)
  const [activePopover, setActivePopover] = useState<'platform' | 'download' | null>(null)
  const [peeking, setPeeking] = useState(initialPeek)
  const hideTimerRef = useRef<number | null>(null)
  const dockHoveredRef = useRef(false)
  const popoverOpenRef = useRef(false)

  dockHoveredRef.current = dockHovered
  popoverOpenRef.current = activePopover !== null

  useEffect(() => {
    if (!initialPeek) return
    setPeeking(true)
    const id = window.setTimeout(() => setPeeking(false), 2400)
    return () => window.clearTimeout(id)
  }, [initialPeek])

  useEffect(() => {
    if (modalOpen) {
      setActivePopover(null)
      setDockActive(false)
      setDockHovered(false)
    }
  }, [modalOpen])

  useEffect(() => {
    if (!activePopover) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActivePopover(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activePopover])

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
      } else if (!dockHoveredRef.current && !popoverOpenRef.current && distFromBottom > 96) {
        if (hideTimerRef.current === null) {
          hideTimerRef.current = window.setTimeout(() => {
            hideTimerRef.current = null
            if (!dockHoveredRef.current && !popoverOpenRef.current) {
              setDockActive(false)
            }
          }, LEAVE_HIDE_DELAY_MS)
        }
      }
    }

    const onMouseLeaveWindow = () => {
      clearTimer()
      if (!popoverOpenRef.current) {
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
      if (!dockHoveredRef.current && !popoverOpenRef.current) {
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

  const hasIcon = Boolean(uploadedIcon)
  const hasBanner = Boolean(activeBanner)
  const hasBoth = hasIcon && hasBanner
  const hasAnyDownloadable = hasIcon || hasBanner

  const downloadButtonLabel = hasBoth
    ? 'Скачать иконку/баннер'
    : hasIcon
      ? 'Скачать иконку'
      : hasBanner
        ? 'Скачать баннер'
        : 'Скачать иконку/баннер'

  const handleDownloadClick = () => {
    if (!hasAnyDownloadable) return
    if (hasBoth) {
      setActivePopover((prev) => (prev === 'download' ? null : 'download'))
      return
    }
    setActivePopover(null)
    if (hasIcon) {
      onDownloadIcon()
    } else if (hasBanner) {
      onDownloadBanner()
    }
  }

  const formatDimensions = (asset: MediaAsset | null) => {
    if (!asset) return ''
    const { width, height } = asset.diagnostics
    return width > 0 && height > 0 ? `${width}×${height}` : ''
  }

  const visible = (dockActive || dockHovered || activePopover !== null || peeking) && !modalOpen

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
        {activePopover === 'platform' && (
          <div className="bottom-dock-popover" role="menu" aria-label="Выбрать платформу">
            {PLATFORM_LIST.map((item) => (
              <button
                key={item.id}
                type="button"
                role="menuitem"
                className={`dock-popover-item${item.id === platform ? ' active' : ''}`}
                onClick={() => {
                  onSelectPlatform(item.id)
                  setActivePopover(null)
                }}
              >
                <span className="dock-dot" style={{ background: item.color }} />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        )}

        {activePopover === 'download' && hasBoth && (
          <div
            className="bottom-dock-popover bottom-dock-popover-download"
            role="menu"
            aria-label="Скачать иконку или баннер"
          >
            <button
              type="button"
              role="menuitem"
              className="dock-popover-item dock-popover-download-item"
              onClick={() => {
                onDownloadIcon()
                setActivePopover(null)
              }}
            >
              <span className="dock-popover-thumb is-icon">
                {uploadedIcon?.mediaType === 'video' ? (
                  <video src={uploadedIcon.src} muted playsInline />
                ) : uploadedIcon ? (
                  <img src={uploadedIcon.src} alt="" />
                ) : (
                  <ImageIcon size={14} />
                )}
              </span>
              <span className="dock-popover-download-text">
                <span>Скачать иконку</span>
                {formatDimensions(uploadedIcon) && (
                  <span className="dock-popover-meta">{formatDimensions(uploadedIcon)}</span>
                )}
              </span>
            </button>

            <button
              type="button"
              role="menuitem"
              className="dock-popover-item dock-popover-download-item"
              onClick={() => {
                onDownloadBanner()
                setActivePopover(null)
              }}
            >
              <span className="dock-popover-thumb is-banner">
                {activeBanner?.mediaType === 'video' ? (
                  <video src={activeBanner.src} muted playsInline />
                ) : activeBanner ? (
                  <img src={activeBanner.src} alt="" />
                ) : (
                  <ImageIcon size={14} />
                )}
              </span>
              <span className="dock-popover-download-text">
                <span>Скачать баннер</span>
                {formatDimensions(activeBanner) && (
                  <span className="dock-popover-meta">{formatDimensions(activeBanner)}</span>
                )}
              </span>
            </button>

            <div className="dock-popover-divider" role="separator" />

            <button
              type="button"
              role="menuitem"
              className="dock-popover-item"
              onClick={() => {
                onDownloadAll()
                setActivePopover(null)
              }}
            >
              <Layers size={15} />
              <span>Скачать оба файла</span>
            </button>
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
            onClick={() => setActivePopover((prev) => (prev === 'platform' ? null : 'platform'))}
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
              setActivePopover(null)
              onOpenSettings()
            }}
            title="Настройки отображения"
          >
            <SlidersHorizontal size={15} />
            <span>Настройки</span>
          </button>

          <button
            type="button"
            className={`dock-download-btn${activePopover === 'download' ? ' is-open' : ''}`}
            onClick={handleDownloadClick}
            disabled={!hasAnyDownloadable}
            title={
              hasAnyDownloadable
                ? downloadButtonLabel
                : 'Сначала загрузите иконку или баннер'
            }
          >
            <Download size={15} />
            <span>{downloadButtonLabel}</span>
          </button>

          <button
            type="button"
            className="dock-share-btn"
            onClick={() => {
              setActivePopover(null)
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

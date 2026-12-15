import { Columns2, Crosshair, Grid2x2, Ruler } from 'lucide-react'
import type { Platform, PreviewSettings } from '../../types/playground'

interface TopBarProps {
  platform: Platform
  settings: PreviewSettings
  onSelectPlatform: (platform: Platform) => void
  onToggleSetting: (key: 'showSpecs' | 'showSafeZone' | 'showCheckerboard') => void
}

const PLATFORMS: { id: Platform; label: string; activeClass: string }[] = [
  { id: 'modrinth', label: 'Modrinth', activeClass: 'is-mr' },
  { id: 'curseforge', label: 'CurseForge', activeClass: 'is-cf' },
  { id: 'youtube', label: 'YouTube', activeClass: 'is-yt' },
  { id: 'discord', label: 'Discord', activeClass: 'is-dc' },
  { id: 'telegram', label: 'Telegram', activeClass: 'is-tg' },
]

export function TopBar({
  platform,
  settings,
  onSelectPlatform,
  onToggleSetting,
}: TopBarProps) {
  return (
    <header className="studio-topbar">
      <div className="studio-brand">
        <div className="studio-brand-mark">IP</div>
        <span className="studio-brand-title">Asset Playground</span>
      </div>

      {/* Platform Switcher */}
      <div
        className="studio-mode-pills"
        role="tablist"
        aria-label="Выбор платформы"
        style={{ overflowX: 'auto', maxWidth: '100%' }}
      >
        {PLATFORMS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={platform === item.id}
            className={`studio-pill-btn${platform === item.id ? ` active ${item.activeClass}` : ''}`}
            onClick={() => onSelectPlatform(item.id)}
          >
            {item.label}
          </button>
        ))}

        <div
          style={{
            width: 1,
            height: 16,
            background: 'var(--studio-border-strong)',
            margin: '0 3px',
            flexShrink: 0,
          }}
        />

        <button
          type="button"
          role="tab"
          aria-selected={platform === 'compare'}
          className={`studio-pill-btn${platform === 'compare' ? ' active' : ''}`}
          onClick={() => onSelectPlatform('compare')}
        >
          <Columns2 size={14} />
          <span>Сравнение</span>
        </button>
      </div>

      {/* Overlay Tools */}
      <div className="studio-topbar-right">
        <div className="studio-mode-pills">
          <button
            type="button"
            className={`studio-pill-btn${settings.showSpecs ? ' active' : ''}`}
            onClick={() => onToggleSetting('showSpecs')}
            title="Показать точные размеры и border-radius на элементах"
          >
            <Ruler size={13} />
            <span>Specs</span>
          </button>
          <button
            type="button"
            className={`studio-pill-btn${settings.showSafeZone ? ' active' : ''}`}
            onClick={() => onToggleSetting('showSafeZone')}
            title="Показать безопасные зоны (в т.ч. YouTube 1546×423 для шапки)"
          >
            <Crosshair size={13} />
            <span>Safe Zone</span>
          </button>
          <button
            type="button"
            className={`studio-pill-btn${settings.showCheckerboard ? ' active' : ''}`}
            onClick={() => onToggleSetting('showCheckerboard')}
            title="Подложка-шахматка для проверки прозрачности"
          >
            <Grid2x2 size={13} />
            <span>Alpha</span>
          </button>
        </div>
      </div>
    </header>
  )
}

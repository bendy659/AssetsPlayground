import { useEffect } from 'react'
import { Image as ImageIcon, LayoutTemplate, Moon, Sun, Type, X } from 'lucide-react'
import type { AppTheme, MediaAsset, ModMetadata } from '../../types/playground'
import { MediaDropzone } from './MediaDropzone'

interface SettingsDrawerProps {
  open: boolean
  theme: AppTheme
  icons: MediaAsset[]
  activeIconId: string | null
  banners: MediaAsset[]
  activeBannerId: string | null
  metadata: ModMetadata
  onClose: () => void
  onChangeTheme: (theme: AppTheme) => void
  onUploadIcons: (files: FileList | File[]) => void
  onAddIconUrl: (url: string) => void
  onSelectIcon: (id: string) => void
  onRemoveIcon: (id: string) => void
  onUploadBanners: (files: FileList | File[]) => void
  onAddBannerUrl: (url: string) => void
  onSelectBanner: (id: string) => void
  onRemoveBanner: (id: string) => void
  onUpdateMetadata: (patch: Partial<ModMetadata>) => void
}

const ALL_LOADERS = ['Fabric', 'NeoForge', 'Forge', 'Quilt']

export function SettingsDrawer({
  open,
  theme,
  icons,
  activeIconId,
  banners,
  activeBannerId,
  metadata,
  onClose,
  onChangeTheme,
  onUploadIcons,
  onAddIconUrl,
  onSelectIcon,
  onRemoveIcon,
  onUploadBanners,
  onAddBannerUrl,
  onSelectBanner,
  onRemoveBanner,
  onUpdateMetadata,
}: SettingsDrawerProps) {
  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  const toggleLoader = (loader: string) => {
    const exists = metadata.loaders.includes(loader)
    if (exists && metadata.loaders.length === 1) return
    const next = exists
      ? metadata.loaders.filter((item) => item !== loader)
      : [...metadata.loaders, loader]
    onUpdateMetadata({ loaders: next })
  }

  return (
    <div
      className={`settings-drawer-layer${open ? ' is-open' : ''}`}
      data-ui-theme={theme}
      aria-hidden={!open}
    >
      <div className="settings-drawer-backdrop" onClick={onClose} />

      <aside className="settings-drawer-panel" role="dialog" aria-modal="true" aria-label="Настройки отображения">
        <header className="settings-drawer-header">
          <h2>Настройки</h2>
          <button
            type="button"
            className="settings-close-btn"
            onClick={onClose}
            aria-label="Закрыть настройки"
          >
            <X size={18} />
          </button>
        </header>

        <div className="settings-drawer-body">
          {/* Theme */}
          <section className="drawer-section">
            <div className="drawer-section-row">
              <span className="drawer-section-title">Тема площадок</span>
              <div className="theme-segmented" role="group" aria-label="Тема">
                <button
                  type="button"
                  className={theme === 'dark' ? 'active' : ''}
                  onClick={() => onChangeTheme('dark')}
                >
                  <Moon size={13} /> Тёмная
                </button>
                <button
                  type="button"
                  className={theme === 'light' ? 'active' : ''}
                  onClick={() => onChangeTheme('light')}
                >
                  <Sun size={13} /> Светлая
                </button>
              </div>
            </div>
          </section>

          {/* Icon / Video Upload */}
          <section className="drawer-section">
            <div className="drawer-section-title">
              <ImageIcon size={13} /> Иконка и видео {icons.length > 0 ? `(${icons.length})` : ''}
            </div>
            <MediaDropzone
              kind="icon"
              assets={icons}
              activeId={activeIconId}
              onUpload={onUploadIcons}
              onAddUrl={onAddIconUrl}
              onSelect={onSelectIcon}
              onRemove={onRemoveIcon}
              compact
            />
          </section>

          {/* Banner Upload */}
          <section className="drawer-section">
            <div className="drawer-section-title">
              <LayoutTemplate size={13} /> Баннер {banners.length > 0 ? `(${banners.length})` : ''}
            </div>
            <MediaDropzone
              kind="banner"
              assets={banners}
              activeId={activeBannerId}
              onUpload={onUploadBanners}
              onAddUrl={onAddBannerUrl}
              onSelect={onSelectBanner}
              onRemove={onRemoveBanner}
              compact
            />
          </section>

          {/* Project / Profile Data */}
          <section className="drawer-section">
            <div className="drawer-section-title">
              <Type size={13} /> Данные проекта / Профиля
            </div>

            <label className="ui-field">
              <span>Название / Канал</span>
              <input
                type="text"
                className="ui-input"
                value={metadata.title}
                onChange={(e) => onUpdateMetadata({ title: e.target.value })}
              />
            </label>

            <label className="ui-field">
              <span>Автор / Ник</span>
              <input
                type="text"
                className="ui-input"
                value={metadata.author}
                onChange={(e) => onUpdateMetadata({ author: e.target.value })}
              />
            </label>

            <label className="ui-field">
              <span>Краткое описание</span>
              <textarea
                className="ui-input ui-textarea"
                rows={3}
                value={metadata.summary}
                onChange={(e) => onUpdateMetadata({ summary: e.target.value })}
              />
            </label>

            <div className="ui-field">
              <span>Загрузчики</span>
              <div className="loader-chips">
                {ALL_LOADERS.map((loader) => {
                  const active = metadata.loaders.includes(loader)
                  return (
                    <button
                      key={loader}
                      type="button"
                      className={`loader-chip${active ? ' active' : ''}`}
                      onClick={() => toggleLoader(loader)}
                    >
                      {loader}
                    </button>
                  )
                })}
              </div>
            </div>
          </section>
        </div>
      </aside>
    </div>
  )
}

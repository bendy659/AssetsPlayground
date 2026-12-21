import { useRef } from 'react'
import { ArrowRight, CheckCircle2, FileUp, Moon, Sparkles, Sun } from 'lucide-react'
import type { AppTheme, MediaAsset, ModMetadata } from '../../types/playground'
import { PRESET_FILE_EXTENSION } from '../../utils/share'
import { MediaDropzone } from './MediaDropzone'

interface OnboardingScreenProps {
  icons: MediaAsset[]
  activeIconId: string | null
  banners: MediaAsset[]
  activeBannerId: string | null
  metadata: ModMetadata
  theme: AppTheme
  onUploadIcons: (files: FileList | File[]) => void
  onAddIconUrl: (url: string) => void
  onSelectIcon: (id: string) => void
  onRemoveIcon: (id: string) => void
  onUploadBanners: (files: FileList | File[]) => void
  onAddBannerUrl: (url: string) => void
  onSelectBanner: (id: string) => void
  onRemoveBanner: (id: string) => void
  onUpdateMetadata: (patch: Partial<ModMetadata>) => void
  onChangeTheme: (theme: AppTheme) => void
  onStartPreview: () => void
  onImportPresetFile: (file: File) => void
}

const ALL_LOADERS = ['Fabric', 'NeoForge', 'Forge', 'Quilt']

export function OnboardingScreen({
  icons,
  activeIconId,
  banners,
  activeBannerId,
  metadata,
  theme,
  onUploadIcons,
  onAddIconUrl,
  onSelectIcon,
  onRemoveIcon,
  onUploadBanners,
  onAddBannerUrl,
  onSelectBanner,
  onRemoveBanner,
  onUpdateMetadata,
  onChangeTheme,
  onStartPreview,
  onImportPresetFile,
}: OnboardingScreenProps) {
  const hasAnyAsset = icons.length > 0 || banners.length > 0
  const presetInputRef = useRef<HTMLInputElement | null>(null)

  const toggleLoader = (loader: string) => {
    const exists = metadata.loaders.includes(loader)
    if (exists && metadata.loaders.length === 1) return
    const next = exists
      ? metadata.loaders.filter((item) => item !== loader)
      : [...metadata.loaders, loader]
    onUpdateMetadata({ loaders: next })
  }

  return (
    <div className="onboarding-backdrop" data-ui-theme={theme}>
      <div className="onboarding-card">
        <header className="onboarding-header">
          <div className="onboarding-brand-row">
            <div className="onboarding-brand-mark">AP</div>
            <div>
              <h1 className="onboarding-title">Asset Playground</h1>
              <p className="onboarding-subtitle">
                Вложите картинку или видео для иконки и/или баннера, чтобы увидеть их на реальных страницах Modrinth, CurseForge, YouTube, Discord и Telegram.
              </p>
            </div>
          </div>
        </header>

        <section className="onboarding-uploads">
          <div className="onboarding-upload-col">
            <div className="onboarding-col-head">
              <span>Иконка / Аватар</span>
              {icons.length > 0 && (
                <span className="onboarding-loaded-badge">
                  <CheckCircle2 size={12} /> {icons.length}
                </span>
              )}
            </div>
            <MediaDropzone
              kind="icon"
              assets={icons}
              activeId={activeIconId}
              onUpload={onUploadIcons}
              onAddUrl={onAddIconUrl}
              onSelect={onSelectIcon}
              onRemove={onRemoveIcon}
            />
          </div>

          <div className="onboarding-upload-col">
            <div className="onboarding-col-head">
              <span>Баннер / Шапка</span>
              {banners.length > 0 && (
                <span className="onboarding-loaded-badge">
                  <CheckCircle2 size={12} /> {banners.length}
                </span>
              )}
            </div>
            <MediaDropzone
              kind="banner"
              assets={banners}
              activeId={activeBannerId}
              onUpload={onUploadBanners}
              onAddUrl={onAddBannerUrl}
              onSelect={onSelectBanner}
              onRemove={onRemoveBanner}
            />
          </div>
        </section>

        {!hasAnyAsset ? (
          <div className="onboarding-gate-hint onboarding-gate-hint-row">
            <div className="onboarding-gate-hint-text">
              <Sparkles size={15} />
              <span>
                Добавьте иконку или баннер (перетащите, выберите или <span className="kbd">Ctrl+V</span>) — либо откройте файл-пресет <span className="kbd">{PRESET_FILE_EXTENSION}</span>.
              </span>
            </div>
            <button
              type="button"
              className="onboarding-preset-btn"
              onClick={() => presetInputRef.current?.click()}
            >
              <FileUp size={14} />
              <span>Открыть пресет</span>
            </button>
            <input
              ref={presetInputRef}
              type="file"
              accept={PRESET_FILE_EXTENSION}
              style={{ display: 'none' }}
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) onImportPresetFile(file)
                e.target.value = ''
              }}
            />
          </div>
        ) : (
          <div className="onboarding-settings-reveal">
            <div className="onboarding-divider" />

            <div className="onboarding-settings-head">
              <h2>Базовые настройки отображения</h2>
              <div className="theme-segmented" role="group" aria-label="Тема площадок">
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

            <div className="onboarding-fields-grid">
              <label className="ui-field">
                <span>Название проекта / Канала</span>
                <input
                  type="text"
                  className="ui-input"
                  value={metadata.title}
                  onChange={(e) => onUpdateMetadata({ title: e.target.value })}
                  placeholder="Например: Aetherian Artifacts"
                />
              </label>

              <label className="ui-field">
                <span>Автор / Никнейм</span>
                <input
                  type="text"
                  className="ui-input"
                  value={metadata.author}
                  onChange={(e) => onUpdateMetadata({ author: e.target.value })}
                  placeholder="Например: denis_dev"
                />
              </label>
            </div>

            <label className="ui-field">
              <span>Краткое описание</span>
              <textarea
                className="ui-input ui-textarea"
                rows={2}
                value={metadata.summary}
                onChange={(e) => onUpdateMetadata({ summary: e.target.value })}
                placeholder="Короткое описание мода, канала или профиля..."
              />
            </label>

            <div className="onboarding-loaders-row">
              <span className="ui-field-label-inline">Загрузчики (Modrinth / CurseForge)</span>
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

            <div className="onboarding-footer">
              <button type="button" className="onboarding-submit-btn" onClick={onStartPreview}>
                <span>Посмотреть</span>
                <ArrowRight size={17} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

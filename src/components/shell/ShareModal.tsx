import { useEffect, useRef, useState } from 'react'
import {
  AlertCircle,
  Check,
  Clock,
  Cloud,
  Copy,
  Download,
  FileUp,
  Globe,
  Loader2,
  Share2,
  X,
} from 'lucide-react'
import type { AppTheme, MediaAsset, ModMetadata, Platform } from '../../types/playground'
import { formatBytes } from '../../utils/imageAnalyzer'
import {
  buildDirectUrlShareLink,
  buildSharedScenePayload,
  downloadPresetFile,
  getConfiguredShareApiUrl,
  PRESET_FILE_EXTENSION,
  uploadShareToCloudflare,
  type ShareTtlDays,
} from '../../utils/share'

interface ShareModalProps {
  open: boolean
  theme: AppTheme
  platform: Platform
  uploadedIcon: MediaAsset | null
  activeBanner: MediaAsset | null
  metadata: ModMetadata
  onClose: () => void
  onImportPresetFile: (file: File) => void
  onNotify: (message: string) => void
}

const TTL_OPTIONS: { days: ShareTtlDays; label: string }[] = [
  { days: 1, label: '1 день' },
  { days: 7, label: '7 дней' },
  { days: 30, label: '30 дней' },
]

export function ShareModal({
  open,
  theme,
  platform,
  uploadedIcon,
  activeBanner,
  metadata,
  onClose,
  onImportPresetFile,
  onNotify,
}: ShareModalProps) {
  const isCloudflareConfigured = Boolean(getConfiguredShareApiUrl())

  const [ttlDays, setTtlDays] = useState<ShareTtlDays>(1)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [generatedUrl, setGeneratedUrl] = useState<string | null>(null)
  const [copiedKey, setCopiedKey] = useState<'cf' | 'direct' | null>(null)

  const [isExporting, setIsExporting] = useState(false)
  const [exportError, setExportError] = useState<string | null>(null)

  const [showDirectUrlBuilder, setShowDirectUrlBuilder] = useState(false)
  const [directIconUrl, setDirectIconUrl] = useState('')
  const [directBannerUrl, setDirectBannerUrl] = useState('')

  const presetInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (!open) return
    setUploadError(null)
    setExportError(null)
    if (uploadedIcon && /^https?:\/\//i.test(uploadedIcon.src)) {
      setDirectIconUrl(uploadedIcon.src)
    }
    if (activeBanner && /^https?:\/\//i.test(activeBanner.src)) {
      setDirectBannerUrl(activeBanner.src)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose, uploadedIcon, activeBanner])

  // Reset cached generated link when scene inputs or TTL change
  useEffect(() => {
    setGeneratedUrl(null)
    setUploadError(null)
  }, [uploadedIcon?.id, activeBanner?.id, metadata.title, metadata.author, metadata.summary, ttlDays])

  if (!open) return null

  const hasAnyMedia = Boolean(uploadedIcon || activeBanner)

  const copyText = async (text: string, key: 'cf' | 'direct') => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedKey(key)
      onNotify('Ссылка скопирована в буфер обмена')
      window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 2200)
    } catch {
      onNotify('Не удалось скопировать автоматически — выделите ссылку вручную')
    }
  }

  const handleCopyCloudflareLink = async () => {
    if (generatedUrl) {
      await copyText(generatedUrl, 'cf')
      return
    }

    setIsUploading(true)
    setUploadError(null)
    try {
      const payload = await buildSharedScenePayload({
        metadata,
        icon: uploadedIcon,
        banner: activeBanner,
      })
      const result = await uploadShareToCloudflare(payload, ttlDays)
      setGeneratedUrl(result.shareUrl)
      await copyText(result.shareUrl, 'cf')
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Не удалось создать ссылку')
    } finally {
      setIsUploading(false)
    }
  }

  const handleExportPreset = async () => {
    setIsExporting(true)
    setExportError(null)
    try {
      const payload = await buildSharedScenePayload({
        metadata,
        icon: uploadedIcon,
        banner: activeBanner,
      })
      const { filename, bytes } = downloadPresetFile(payload)
      onNotify(`Сохранён файл ${filename} (${formatBytes(bytes)})`)
    } catch (err) {
      setExportError(err instanceof Error ? err.message : 'Не удалось сохранить файл пресета')
    } finally {
      setIsExporting(false)
    }
  }

  const directUrlResult =
    directIconUrl.trim() || directBannerUrl.trim()
      ? buildDirectUrlShareLink({
          iconUrl: directIconUrl,
          bannerUrl: directBannerUrl,
          platform,
          theme,
          metadata,
        })
      : ''

  return (
    <div
      className="share-modal-layer"
      data-ui-theme={theme}
      role="dialog"
      aria-modal="true"
      aria-label="Поделиться предпросмотром"
    >
      <div className="share-modal-backdrop" onClick={onClose} />

      <div className="share-modal-card">
        <header className="share-modal-header">
          <div className="share-modal-title-wrap">
            <Share2 size={17} style={{ color: 'var(--ui-accent)' }} />
            <h2>Поделиться предпросмотром</h2>
          </div>
          <button type="button" className="settings-close-btn" onClick={onClose} aria-label="Закрыть">
            <X size={18} />
          </button>
        </header>

        <div className="share-modal-body">
          {/* Scene summary */}
          <div className="share-summary-bar">
            <span className="share-summary-pill">
              Иконка: <strong>{uploadedIcon ? 'Да' : 'Нет'}</strong>
            </span>
            <span className="share-summary-pill">
              Баннер: <strong>{activeBanner ? 'Да' : 'Нет'}</strong>
            </span>
          </div>

          {!hasAnyMedia && (
            <div className="share-alert share-alert-warn">
              <AlertCircle size={15} />
              <span>Сейчас не загружено ни иконки, ни баннера — передадутся только настройки и текст.</span>
            </div>
          )}

          {/* Method 1: One-click Cloudflare Link */}
          <section className="share-section">
            <div className="share-section-head">
              <div className="share-section-title">
                <Cloud size={15} />
                <span>По ссылке</span>
              </div>

              <div className="share-ttl-wrap" role="group" aria-label="Срок хранения ссылки">
                <Clock size={12} className="share-ttl-icon" />
                {TTL_OPTIONS.map((opt) => (
                  <button
                    key={opt.days}
                    type="button"
                    className={`share-ttl-chip${ttlDays === opt.days ? ' active' : ''}`}
                    onClick={() => setTtlDays(opt.days)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <p className="share-section-desc">
              Изображения временно загрузятся на сервер Cloudflare и автоматически удалятся через{' '}
              <strong>{TTL_OPTIONS.find((o) => o.days === ttlDays)?.label}</strong>.
            </p>

            <button
              type="button"
              className="share-primary-btn"
              onClick={() => void handleCopyCloudflareLink()}
              disabled={isUploading || !isCloudflareConfigured}
            >
              {isUploading ? (
                <>
                  <Loader2 size={16} className="share-spin" />
                  <span>Загружаю...</span>
                </>
              ) : copiedKey === 'cf' ? (
                <>
                  <Check size={16} />
                  <span>Ссылка скопирована!</span>
                </>
              ) : (
                <>
                  <Copy size={16} />
                  <span>Скопировать ссылку</span>
                </>
              )}
            </button>

            {!isCloudflareConfigured && (
              <div className="share-alert share-alert-warn">
                <AlertCircle size={15} />
                <span>
                  Сервер ссылок ещё не подключён (переменная <code>VITE_SHARE_API_URL</code>). Пока можно делиться файлом{' '}
                  <code>{PRESET_FILE_EXTENSION}</code> ниже.
                </span>
              </div>
            )}

            {uploadError && (
              <div className="share-alert share-alert-error">
                <AlertCircle size={15} />
                <span>{uploadError}</span>
              </div>
            )}

            {generatedUrl && (
              <div className="share-result-box">
                <input
                  type="text"
                  className="ui-input share-result-input"
                  value={generatedUrl}
                  readOnly
                  onFocus={(e) => e.currentTarget.select()}
                />
                <button
                  type="button"
                  className="share-secondary-btn"
                  onClick={() => void copyText(generatedUrl, 'cf')}
                >
                  {copiedKey === 'cf' ? <Check size={14} /> : <Copy size={14} />}
                  <span>{copiedKey === 'cf' ? 'Готово' : 'Копировать'}</span>
                </button>
              </div>
            )}
          </section>

          {/* Method 2: Offline .assetsplay preset file */}
          <section className="share-section">
            <div className="share-section-head">
              <div className="share-section-title">
                <Download size={15} />
                <span>Файлом ({PRESET_FILE_EXTENSION})</span>
              </div>
              <span className="share-badge">Работает без Cloudflare и VPN</span>
            </div>

            <p className="share-section-desc">
              Сохраняет сцену в один файл без потери качества. Отправьте его в Telegram/Discord — получатель просто перетащит файл на сайт.
            </p>

            <div className="share-actions-grid">
              <button
                type="button"
                className="share-secondary-btn share-btn-full"
                onClick={() => void handleExportPreset()}
                disabled={isExporting}
              >
                {isExporting ? <Loader2 size={15} className="share-spin" /> : <Download size={15} />}
                <span>Скачать {PRESET_FILE_EXTENSION}</span>
              </button>

              <button
                type="button"
                className="share-secondary-btn share-btn-full"
                onClick={() => presetInputRef.current?.click()}
              >
                <FileUp size={15} />
                <span>Открыть {PRESET_FILE_EXTENSION}</span>
              </button>
              <input
                ref={presetInputRef}
                type="file"
                accept={PRESET_FILE_EXTENSION}
                style={{ display: 'none' }}
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) {
                    onImportPresetFile(file)
                    onClose()
                  }
                  e.target.value = ''
                }}
              />
            </div>

            {exportError && (
              <div className="share-alert share-alert-error">
                <AlertCircle size={15} />
                <span>{exportError}</span>
              </div>
            )}
          </section>

          {/* Method 3: Direct external image URLs (collapsed by default) */}
          <section className="share-section share-section-compact">
            <button
              type="button"
              className="share-collapse-toggle"
              onClick={() => setShowDirectUrlBuilder((prev) => !prev)}
            >
              <span className="share-section-title">
                <Globe size={15} />
                <span>По прямому URL картинки (без сервера)</span>
              </span>
              <span className="share-collapse-hint">{showDirectUrlBuilder ? 'Скрыть' : 'Открыть'}</span>
            </button>

            {showDirectUrlBuilder && (
              <div className="share-direct-body">
                <p className="share-section-desc">
                  Если картинка уже залита в интернет, вставьте прямую ссылку — соберётся URL без Cloudflare.
                </p>
                <label className="ui-field">
                  <span>URL иконки</span>
                  <input
                    type="url"
                    className="ui-input"
                    value={directIconUrl}
                    onChange={(e) => setDirectIconUrl(e.target.value)}
                    placeholder="https://example.com/icon.png"
                  />
                </label>
                <label className="ui-field">
                  <span>URL баннера</span>
                  <input
                    type="url"
                    className="ui-input"
                    value={directBannerUrl}
                    onChange={(e) => setDirectBannerUrl(e.target.value)}
                    placeholder="https://example.com/banner.png"
                  />
                </label>

                {directUrlResult && (
                  <div className="share-result-box">
                    <input
                      type="text"
                      className="ui-input share-result-input"
                      value={directUrlResult}
                      readOnly
                      onFocus={(e) => e.currentTarget.select()}
                    />
                    <button
                      type="button"
                      className="share-secondary-btn"
                      onClick={() => void copyText(directUrlResult, 'direct')}
                    >
                      {copiedKey === 'direct' ? <Check size={14} /> : <Copy size={14} />}
                      <span>{copiedKey === 'direct' ? 'Скопировано' : 'Копировать'}</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}

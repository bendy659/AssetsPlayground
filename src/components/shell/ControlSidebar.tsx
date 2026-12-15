import { useRef, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Film,
  Info,
  Pause,
  Play,
  RotateCcw,
  Sliders,
  Sparkles,
  Type,
  Upload,
  X,
} from 'lucide-react'
import type {
  CurseForgeFitMode,
  IconAsset,
  ModMetadata,
  PreviewSettings,
  RenderingMode,
  TransparentPaddingMode,
} from '../../types/playground'
import { formatBytes, formatDuration } from '../../utils/imageAnalyzer'
import { AssetMedia } from './AssetMedia'

interface ControlSidebarProps {
  assets: IconAsset[]
  activeAsset: IconAsset
  metadata: ModMetadata
  settings: PreviewSettings
  onUploadFiles: (files: FileList | File[]) => void
  onSelectAsset: (id: string) => void
  onRemoveAsset: (id: string) => void
  onResetDemos: () => void
  onUpdateSettings: (patch: Partial<PreviewSettings>) => void
  onUpdateMetadata: (patch: Partial<ModMetadata>) => void
}

const ALL_LOADERS = ['Fabric', 'NeoForge', 'Forge', 'Quilt']

export function ControlSidebar({
  assets,
  activeAsset,
  metadata,
  settings,
  onUploadFiles,
  onSelectAsset,
  onRemoveAsset,
  onResetDemos,
  onUpdateSettings,
  onUpdateMetadata,
}: ControlSidebarProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [isLocalDragging, setIsLocalDragging] = useState(false)

  const diag = activeAsset.diagnostics
  const hasAnyVideo = assets.some((item) => item.mediaType === 'video')
  const isVideo = activeAsset.mediaType === 'video'

  const toggleLoader = (loader: string) => {
    const exists = metadata.loaders.includes(loader)
    if (exists && metadata.loaders.length === 1) return
    const next = exists
      ? metadata.loaders.filter((item) => item !== loader)
      : [...metadata.loaders, loader]
    onUpdateMetadata({ loaders: next })
  }

  const sizeTooLargeForModrinth =
    !isVideo && diag.fileSizeBytes !== null && diag.fileSizeBytes > 256 * 1024
  const tooSmallForCurseForge = diag.width > 0 && (diag.width < 400 || diag.height < 400)

  return (
    <aside className="studio-sidebar">
      {/* 1. Upload & Variants Tray */}
      <section className="sidebar-section">
        <div className="sidebar-section-header">
          <span className="sidebar-section-title">
            <Upload size={13} /> Иконки ({assets.length})
          </span>
          <button
            type="button"
            onClick={onResetDemos}
            title="Восстановить демо-иконки"
            style={{
              border: 'none',
              background: 'transparent',
              color: 'var(--studio-text-dim)',
              fontSize: 11,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              cursor: 'pointer',
              padding: 0,
            }}
          >
            <RotateCcw size={11} /> Демо
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml,video/mp4,video/webm,video/quicktime,video/ogg,.mp4,.webm,.mov,.m4v,.ogv"
          multiple
          hidden
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              onUploadFiles(e.target.files)
              e.target.value = ''
            }
          }}
        />

        <div
          className={`dropzone${isLocalDragging ? ' dragging' : ''}`}
          role="button"
          tabIndex={0}
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click()
          }}
          onDragOver={(e) => {
            e.preventDefault()
            setIsLocalDragging(true)
          }}
          onDragLeave={() => setIsLocalDragging(false)}
          onDrop={(e) => {
            e.preventDefault()
            setIsLocalDragging(false)
            if (e.dataTransfer.files.length > 0) onUploadFiles(e.dataTransfer.files)
          }}
        >
          <Upload size={18} style={{ color: 'var(--studio-accent)' }} />
          <div className="dropzone-title">Загрузи иконку или видео</div>
          <div className="dropzone-sub">
            PNG, WebP, GIF, MP4, WebM, MOV · пачкой или <span className="kbd">Ctrl+V</span>
          </div>
        </div>

        <div className="asset-tray">
          {assets.map((asset, index) => {
            const isActive = asset.id === activeAsset.id
            const isPix =
              settings.rendering === 'pixelated' ||
              (settings.rendering === 'auto' && asset.diagnostics.isAutoPixelatedOnModrinth)

            return (
              <div
                key={asset.id}
                role="button"
                tabIndex={0}
                title={`${asset.name} (${asset.diagnostics.width}×${asset.diagnostics.height}${asset.mediaType === 'video' ? ` · ${formatDuration(asset.diagnostics.durationSec)}` : ''})`}
                className={`asset-thumb-btn checkerboard-bg${isActive ? ' active' : ''}${isPix ? ' pixelated' : ''}`}
                onClick={() => onSelectAsset(asset.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') onSelectAsset(asset.id)
                }}
              >
                <AssetMedia
                  src={asset.src}
                  alt={asset.name}
                  mediaType={asset.mediaType}
                  playing={settings.videoPlaying}
                  playbackRate={settings.videoPlaybackRate}
                />
                {asset.mediaType === 'video' && (
                  <span className="asset-video-badge">
                    <Film size={8} />
                  </span>
                )}
                <span className="asset-index-tag">{index + 1}</span>
                {assets.length > 1 && (
                  <button
                    type="button"
                    className="asset-thumb-remove"
                    aria-label={`Удалить ${asset.name}`}
                    onClick={(e) => {
                      e.stopPropagation()
                      onRemoveAsset(asset.id)
                    }}
                  >
                    <X size={10} />
                  </button>
                )}
              </div>
            )
          })}
        </div>

        {assets.length > 1 && (
          <label className="toggle-line" onClick={() => onUpdateSettings({ compareAllUploadedInList: !settings.compareAllUploadedInList })}>
            <span>A/B: все варианты в списке</span>
            <span className={`switch${settings.compareAllUploadedInList ? ' on' : ''}`} />
          </label>
        )}
      </section>

      {/* 2. Real-time Diagnostics */}
      <section className="sidebar-section">
        <div className="sidebar-section-header">
          <span className="sidebar-section-title">
            <Sparkles size={13} /> Анализ иконки
          </span>
          <span
            style={{
              fontFamily: 'var(--studio-mono)',
              fontSize: 10.5,
              color: 'var(--studio-text-dim)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              maxWidth: 145,
            }}
            title={activeAsset.name}
          >
            {activeAsset.name}
          </span>
        </div>

        <div className="diag-grid">
          <div className="diag-cell">
            <div className="diag-label">Разрешение</div>
            <div className="diag-value">
              {diag.width}×{diag.height}px
            </div>
          </div>
          <div className="diag-cell">
            <div className="diag-label">Пропорции</div>
            <div className="diag-value">
              {diag.isSquare ? '1:1 (квадрат)' : `${diag.aspectRatio.toFixed(2)}:1`}
            </div>
          </div>
          <div className="diag-cell">
            <div className="diag-label">{isVideo ? 'Видео / Вес' : 'Размер файла'}</div>
            <div className="diag-value">
              {isVideo
                ? `${formatDuration(diag.durationSec)} · ${formatBytes(diag.fileSizeBytes)}`
                : formatBytes(diag.fileSizeBytes)}
            </div>
          </div>
          <div className="diag-cell">
            <div className="diag-label">Прозрачность</div>
            <div className="diag-value">
              {diag.hasTransparentCorners
                ? 'Углы alpha=0'
                : diag.hasTransparency
                  ? 'Частичная'
                  : 'Непрозрачная'}
            </div>
          </div>
        </div>

        <div className="diag-checks">
          {!diag.isSquare ? (
            <div className="diag-check warn">
              <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>Не квадрат (1:1). Modrinth впишет через contain, CurseForge обрежет по краям.</span>
            </div>
          ) : (
            <div className="diag-check ok">
              <CheckCircle2 size={14} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>Идеальные пропорции 1:1 для обеих площадок.</span>
            </div>
          )}

          {tooSmallForCurseForge && (
            <div className="diag-check warn">
              <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>CurseForge требует минимум 400×400px (сейчас {diag.width}×{diag.height}px).</span>
            </div>
          )}

          {sizeTooLargeForModrinth && (
            <div className="diag-check warn">
              <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>Файл &gt; 256 KiB — Modrinth может не принять загрузку без сжатия.</span>
            </div>
          )}

          {isVideo && (
            <div className="diag-check info">
              <Film size={14} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>
                Видео-превью (loop, без звука). Для публикации на Modrinth/CurseForge потом сконвертируй в GIF, WebP или APNG.
              </span>
            </div>
          )}

          {diag.hasTransparentCorners && (
            <div className="diag-check info">
              <Info size={14} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>Modrinth обнаружит прозрачные углы 8×8 и добавит внутренний отступ (6/96).</span>
            </div>
          )}

          {diag.isAutoPixelatedOnModrinth && (
            <div className="diag-check info">
              <Info size={14} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>Ширина &lt; 32px — Modrinth автоматически включит pixel-art рендер (pixelated).</span>
            </div>
          )}
        </div>
      </section>

      {/* 3. Rendering & Preset Tweaks */}
      <section className="sidebar-section">
        <div className="sidebar-section-header">
          <span className="sidebar-section-title">
            <Sliders size={13} /> Параметры пресетов
          </span>
        </div>

        {hasAnyVideo && (
          <>
            <div className="control-row">
              <span>Видео-превью</span>
              <button
                type="button"
                onClick={() => onUpdateSettings({ videoPlaying: !settings.videoPlaying })}
                style={{
                  border: '1px solid var(--studio-border-strong)',
                  background: settings.videoPlaying ? 'rgba(27, 217, 106, 0.14)' : 'rgba(0,0,0,0.28)',
                  color: settings.videoPlaying ? '#a7f3c8' : 'var(--studio-text)',
                  borderRadius: 6,
                  padding: '4px 10px',
                  fontSize: 11.5,
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  cursor: 'pointer',
                }}
              >
                {settings.videoPlaying ? <Pause size={12} /> : <Play size={12} />}
                <span>{settings.videoPlaying ? 'Пауза' : 'Играть'}</span>
              </button>
            </div>

            <div className="control-row">
              <span>Скорость видео</span>
              <div className="segmented">
                {[0.5, 1, 1.5, 2].map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    className={settings.videoPlaybackRate === rate ? 'active' : ''}
                    onClick={() => onUpdateSettings({ videoPlaybackRate: rate })}
                  >
                    {rate}×
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        <div className="control-row">
          <span>Сглаживание</span>
          <div className="segmented">
            {(['auto', 'pixelated', 'smooth'] as RenderingMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                className={settings.rendering === mode ? 'active' : ''}
                onClick={() => onUpdateSettings({ rendering: mode })}
              >
                {mode === 'auto' ? 'Авто' : mode === 'pixelated' ? 'Pixel' : 'Smooth'}
              </button>
            ))}
          </div>
        </div>

        <div className="control-row">
          <span title="Modrinth Avatar.vue padTransparentCorners">MR Alpha-Pad</span>
          <div className="segmented">
            {(['auto', 'on', 'off'] as TransparentPaddingMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                className={settings.modrinthPadCorners === mode ? 'active' : ''}
                onClick={() => onUpdateSettings({ modrinthPadCorners: mode })}
              >
                {mode === 'auto' ? 'Авто' : mode === 'on' ? 'Вкл' : 'Выкл'}
              </button>
            ))}
          </div>
        </div>

        <div className="control-row">
          <span>CF object-fit</span>
          <div className="segmented">
            {(['cover', 'contain'] as CurseForgeFitMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                className={settings.curseForgeFit === mode ? 'active' : ''}
                onClick={() => onUpdateSettings({ curseForgeFit: mode })}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        {!settings.compareAllUploadedInList && (
          <div className="control-row">
            <span>Позиция в ленте</span>
            <div className="segmented">
              {([0, 1, 2] as const).map((pos) => (
                <button
                  key={pos}
                  type="button"
                  className={settings.userCardPosition === pos ? 'active' : ''}
                  onClick={() => onUpdateSettings({ userCardPosition: pos })}
                >
                  #{pos + 1}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 4. Mod / Channel Metadata Editor */}
      <section className="sidebar-section">
        <div className="sidebar-section-header">
          <span className="sidebar-section-title">
            <Type size={13} /> Данные проекта / профиля
          </span>
        </div>

        <label className="field-label">
          <span>Название / Канал</span>
          <input
            type="text"
            className="studio-input"
            value={metadata.title}
            onChange={(e) => onUpdateMetadata({ title: e.target.value })}
          />
        </label>

        <label className="field-label">
          <span>Автор / Ник</span>
          <input
            type="text"
            className="studio-input"
            value={metadata.author}
            onChange={(e) => onUpdateMetadata({ author: e.target.value })}
          />
        </label>

        <label className="field-label">
          <span>Краткое описание</span>
          <textarea
            className="studio-input studio-textarea"
            value={metadata.summary}
            onChange={(e) => onUpdateMetadata({ summary: e.target.value })}
          />
        </label>

        <div className="field-label">
          <span>Загрузчики</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 2 }}>
            {ALL_LOADERS.map((loader) => {
              const active = metadata.loaders.includes(loader)
              return (
                <button
                  key={loader}
                  type="button"
                  onClick={() => toggleLoader(loader)}
                  style={{
                    border: active
                      ? '1px solid rgba(27, 217, 106, 0.45)'
                      : '1px solid var(--studio-border)',
                    background: active ? 'rgba(27, 217, 106, 0.12)' : 'rgba(0,0,0,0.22)',
                    color: active ? '#a7f3c8' : 'var(--studio-text-muted)',
                    borderRadius: 6,
                    fontSize: 11,
                    fontWeight: 600,
                    padding: '4px 8px',
                    cursor: 'pointer',
                  }}
                >
                  {loader}
                </button>
              )
            })}
          </div>
        </div>
      </section>
    </aside>
  )
}

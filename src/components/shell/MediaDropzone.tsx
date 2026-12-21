import { useRef, useState } from 'react'
import { Film, Image as ImageIcon, LayoutTemplate, Link2, Plus, Upload, X } from 'lucide-react'
import type { MediaAsset } from '../../types/playground'
import { AssetMedia } from './AssetMedia'

interface MediaDropzoneProps {
  kind: 'icon' | 'banner'
  assets: MediaAsset[]
  activeId: string | null
  onUpload: (files: FileList | File[]) => void
  onAddUrl?: (url: string) => void
  onSelect: (id: string) => void
  onRemove: (id: string) => void
  compact?: boolean
}

export function MediaDropzone({
  kind,
  assets,
  activeId,
  onUpload,
  onAddUrl,
  onSelect,
  onRemove,
  compact = false,
}: MediaDropzoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [urlDraft, setUrlDraft] = useState('')

  const submitUrl = () => {
    const trimmed = urlDraft.trim()
    if (!trimmed || !onAddUrl) return
    onAddUrl(trimmed)
    setUrlDraft('')
  }

  const isBanner = kind === 'banner'
  const title = isBanner ? 'Загрузить баннер' : 'Загрузить иконку или видео'
  const subtitle = isBanner
    ? '16:9 / шапка · PNG, JPG, WebP, GIF, MP4, WebM'
    : '1:1 / аватар · PNG, WebP, GIF, MP4, WebM, MOV'

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onUpload(e.dataTransfer.files)
    }
  }

  return (
    <div className={`media-uploader${compact ? ' is-compact' : ''}`}>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml,image/avif,video/mp4,video/webm,video/quicktime,video/ogg,.mp4,.webm,.mov,.m4v,.ogv"
        multiple
        hidden
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            onUpload(e.target.files)
            e.target.value = ''
          }
        }}
      />

      <div
        className={`upload-zone${isDragging ? ' dragging' : ''}${assets.length > 0 ? ' has-files' : ''}`}
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            inputRef.current?.click()
          }
        }}
        onDragOver={(e) => {
          e.preventDefault()
          e.stopPropagation()
          setIsDragging(true)
        }}
        onDragLeave={(e) => {
          e.stopPropagation()
          setIsDragging(false)
        }}
        onDrop={handleDrop}
      >
        <div className="upload-zone-icon">
          {assets.length > 0 ? (
            <Plus size={18} />
          ) : isBanner ? (
            <LayoutTemplate size={20} />
          ) : (
            <ImageIcon size={20} />
          )}
        </div>
        <div className="upload-zone-title">
          {assets.length > 0 ? (isBanner ? 'Добавить ещё баннер' : 'Добавить ещё иконку / видео') : title}
        </div>
        <div className="upload-zone-sub">{subtitle}</div>
        {assets.length === 0 && (
          <span className="upload-zone-btn">
            <Upload size={13} /> Выбрать файл
          </span>
        )}
      </div>

      {onAddUrl && (
        <div className="media-url-row">
          <Link2 size={13} className="media-url-icon" />
          <input
            type="url"
            className="media-url-input"
            value={urlDraft}
            onChange={(e) => setUrlDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                submitUrl()
              }
            }}
            placeholder={isBanner ? 'Или вставьте URL баннера...' : 'Или вставьте URL иконки...'}
          />
          <button
            type="button"
            className="media-url-submit"
            onClick={submitUrl}
            disabled={!urlDraft.trim()}
            title="Загрузить по URL"
          >
            <Plus size={14} />
          </button>
        </div>
      )}

      {assets.length > 0 && (
        <div className={`media-tray ${isBanner ? 'is-banner' : 'is-icon'}`}>
          {assets.map((asset) => {
            const isActive = asset.id === activeId
            const isPix = !isBanner && asset.diagnostics.isAutoPixelatedOnModrinth
            return (
              <div
                key={asset.id}
                role="button"
                tabIndex={0}
                title={asset.name}
                className={`media-thumb${isBanner ? ' is-banner' : ''}${isActive ? ' active' : ''}${isPix ? ' pixelated' : ''}`}
                onClick={() => onSelect(asset.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    onSelect(asset.id)
                  }
                }}
              >
                <AssetMedia
                  src={asset.src}
                  alt={asset.name}
                  mediaType={asset.mediaType}
                  playing
                />
                {asset.mediaType === 'video' && (
                  <span className="media-video-pill">
                    <Film size={9} />
                  </span>
                )}
                <button
                  type="button"
                  className="media-thumb-remove"
                  aria-label={`Удалить ${asset.name}`}
                  onClick={(e) => {
                    e.stopPropagation()
                    onRemove(asset.id)
                  }}
                >
                  <X size={11} />
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

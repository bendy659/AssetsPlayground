import type { CSSProperties } from 'react'
import type { IconAsset, PreviewSettings } from '../../types/playground'
import { AssetMedia } from '../shell/AssetMedia'
import { PresetBadge } from '../shell/PresetBadge'

interface CurseForgeIconProps {
  src: string
  alt: string
  size?: number
  fillSquare?: boolean
  radiusPx?: number
  borderless?: boolean
  extraClassName?: string
  asset?: IconAsset
  settings: PreviewSettings
  showOverlay?: boolean
  hideSpecPill?: boolean
  specLabelOverride?: string
}

export function CurseForgeIcon({
  src,
  alt,
  size = 108,
  fillSquare = false,
  radiusPx = 0,
  borderless = false,
  extraClassName = '',
  asset,
  settings,
  showOverlay = true,
  hideSpecPill = false,
  specLabelOverride,
}: CurseForgeIconProps) {
  const shouldPixelate =
    settings.rendering === 'pixelated'
      ? true
      : settings.rendering === 'smooth'
        ? false
        : Boolean(asset?.diagnostics.width && asset.diagnostics.width < 32)

  const frameStyle: CSSProperties = fillSquare
    ? {
        width: '100%',
        height: '100%',
        borderRadius: `${radiusPx}px`,
      }
    : {
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: `${radiusPx}px`,
      }

  const fullSpecTitle = fillSquare
    ? `1:1 Grid Art · border-radius: ${radiusPx}px · object-fit: ${settings.curseForgeFit}`
    : `${size}×${size}px · border-radius: ${radiusPx}px · object-fit: ${settings.curseForgeFit}`

  const label =
    specLabelOverride ??
    (fillSquare
      ? `1:1 r${radiusPx} · ${settings.curseForgeFit}`
      : size >= 64
        ? `${size} r${radiusPx}`
        : `${size}px`)

  const frameClasses = [
    'cf-icon-frame',
    borderless ? 'borderless' : '',
    extraClassName,
    showOverlay && settings.showCheckerboard ? 'checkerboard-bg' : '',
  ]
    .filter(Boolean)
    .join(' ')

  const content = (
    <div className={frameClasses} style={frameStyle}>
      <AssetMedia
        src={src}
        alt={alt}
        mediaType={asset?.mediaType ?? 'image'}
        className={`cf-icon-img${shouldPixelate ? ' pixelated' : ''}`}
        style={{ objectFit: settings.curseForgeFit }}
        playing={settings.videoPlaying}
        playbackRate={settings.videoPlaybackRate}
      />
    </div>
  )

  if (!showOverlay) return content

  return (
    <PresetBadge
      label={label}
      fullSpecTitle={fullSpecTitle}
      radiusCss={`${radiusPx}px`}
      showSpecs={settings.showSpecs}
      hideSpecPill={hideSpecPill || (!fillSquare && size < 44)}
      showSafeZone={settings.showSafeZone}
      fill={fillSquare}
    >
      {content}
    </PresetBadge>
  )
}

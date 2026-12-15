import type { CSSProperties } from 'react'
import type { IconAsset, PreviewSettings } from '../../types/playground'
import { AssetMedia } from '../shell/AssetMedia'
import { PresetBadge } from '../shell/PresetBadge'

interface ModrinthAvatarProps {
  src: string
  alt: string
  size: number
  asset?: IconAsset
  settings: PreviewSettings
  noShadow?: boolean
  raised?: boolean
  responsiveCard?: boolean
  enablePadTransparentCorners?: boolean
  showOverlay?: boolean
  hideSpecPill?: boolean
  specSuffix?: string
}

export function ModrinthAvatar({
  src,
  alt,
  size,
  asset,
  settings,
  noShadow = false,
  raised = false,
  responsiveCard = false,
  enablePadTransparentCorners = true,
  showOverlay = true,
  hideSpecPill = false,
  specSuffix,
}: ModrinthAvatarProps) {
  const shouldPixelate =
    settings.rendering === 'pixelated'
      ? true
      : settings.rendering === 'smooth'
        ? false
        : Boolean(asset?.diagnostics.isAutoPixelatedOnModrinth)

  const shouldPad =
    enablePadTransparentCorners &&
    (settings.modrinthPadCorners === 'on'
      ? true
      : settings.modrinthPadCorners === 'off'
        ? false
        : Boolean(asset?.diagnostics.hasTransparentCorners))

  const radiusNumber = Number(((16 / 96) * size).toFixed(1))
  const radiusCss = `calc(16 / 96 * ${size}px)`
  const fullSpecTitle = `${size}×${size}px · border-radius: ${radiusNumber}px · object-fit: contain${shouldPad ? ' · padded (6/96)' : ''}`
  const compactLabel =
    size >= 90
      ? `${size} r${Math.round(radiusNumber)}${shouldPad ? ' pad' : ''}`
      : size >= 56
        ? `${size} r${Math.round(radiusNumber)}`
        : `${size}px`
  const specLabel = specSuffix ? `${compactLabel} ${specSuffix}` : compactLabel

  const boxStyle = {
    '--_size': `${size}px`,
  } as CSSProperties

  const boxClasses = [
    'mr-avatar-box',
    noShadow ? 'no-shadow' : '',
    raised ? 'raised' : '',
    shouldPad ? 'padded' : '',
    responsiveCard ? 'mr-card-icon-responsive' : '',
    showOverlay && settings.showCheckerboard ? 'checkerboard-bg' : '',
  ]
    .filter(Boolean)
    .join(' ')

  const content = (
    <div className={boxClasses} style={boxStyle}>
      <AssetMedia
        src={src}
        alt={alt}
        mediaType={asset?.mediaType ?? 'image'}
        className={`mr-avatar-img${shouldPixelate ? ' pixelated' : ''}`}
        playing={settings.videoPlaying}
        playbackRate={settings.videoPlaybackRate}
      />
    </div>
  )

  if (!showOverlay) return content

  return (
    <PresetBadge
      label={specLabel}
      fullSpecTitle={fullSpecTitle}
      radiusCss={radiusCss}
      showSpecs={settings.showSpecs}
      hideSpecPill={hideSpecPill || size < 44}
      showSafeZone={settings.showSafeZone}
    >
      {content}
    </PresetBadge>
  )
}

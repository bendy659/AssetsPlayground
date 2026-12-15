import type { CSSProperties } from 'react'
import type { MediaAsset } from '../../types/playground'
import { AssetMedia } from '../shell/AssetMedia'

interface ModrinthAvatarProps {
  src: string
  alt: string
  size: number
  asset?: MediaAsset | null
  noShadow?: boolean
  raised?: boolean
  circle?: boolean
  responsiveCard?: boolean
}

export function ModrinthAvatar({
  src,
  alt,
  size,
  asset,
  noShadow = false,
  raised = false,
  circle = false,
  responsiveCard = false,
}: ModrinthAvatarProps) {
  const shouldPixelate = Boolean(asset?.diagnostics.isAutoPixelatedOnModrinth)
  const shouldPad = !circle && Boolean(asset?.diagnostics.hasTransparentCorners)

  const boxStyle = {
    '--_size': `${size}px`,
  } as CSSProperties

  const boxClasses = [
    'mr-avatar-box',
    noShadow ? 'no-shadow' : '',
    raised ? 'raised' : '',
    shouldPad ? 'padded' : '',
    circle ? 'circle' : '',
    responsiveCard ? 'mr-card-icon-responsive' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={boxClasses} style={boxStyle}>
      <AssetMedia
        src={src}
        alt={alt}
        mediaType={asset?.mediaType ?? 'image'}
        className={`mr-avatar-img${shouldPixelate ? ' pixelated' : ''}`}
      />
    </div>
  )
}

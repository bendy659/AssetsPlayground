import type { CSSProperties } from 'react'
import type { MediaAsset } from '../../types/playground'
import { AssetMedia } from '../shell/AssetMedia'

interface CurseForgeIconProps {
  src: string
  alt: string
  size?: number
  fillSquare?: boolean
  radiusPx?: number
  borderless?: boolean
  extraClassName?: string
  asset?: MediaAsset | null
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
}: CurseForgeIconProps) {
  const shouldPixelate = Boolean(asset?.diagnostics.width && asset.diagnostics.width < 32)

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

  const frameClasses = [
    'cf-icon-frame',
    borderless ? 'borderless' : '',
    extraClassName,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={frameClasses} style={frameStyle}>
      <AssetMedia
        src={src}
        alt={alt}
        mediaType={asset?.mediaType ?? 'image'}
        className={`cf-icon-img${shouldPixelate ? ' pixelated' : ''}`}
        style={{ objectFit: 'cover' }}
      />
    </div>
  )
}

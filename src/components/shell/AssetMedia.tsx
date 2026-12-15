import { useEffect, useRef, type CSSProperties } from 'react'
import type { MediaType } from '../../types/playground'

interface AssetMediaProps {
  src: string
  alt: string
  mediaType?: MediaType
  className?: string
  style?: CSSProperties
  playing?: boolean
  playbackRate?: number
}

export function AssetMedia({
  src,
  alt,
  mediaType = 'image',
  className,
  style,
  playing = true,
  playbackRate = 1,
}: AssetMediaProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null)

  useEffect(() => {
    const el = videoRef.current
    if (!el || mediaType !== 'video') return
    el.playbackRate = playbackRate
  }, [mediaType, playbackRate, src])

  useEffect(() => {
    const el = videoRef.current
    if (!el || mediaType !== 'video') return
    if (playing) {
      el.play().catch(() => {
        // Autoplay may wait until decoded; muted+autoPlay handles initial start
      })
    } else {
      el.pause()
    }
  }, [mediaType, playing, src])

  if (mediaType === 'video') {
    return (
      <video
        ref={videoRef}
        src={src}
        aria-label={alt}
        className={className}
        style={style}
        autoPlay={playing}
        loop
        muted
        playsInline
        draggable={false}
      />
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      style={style}
      draggable={false}
    />
  )
}

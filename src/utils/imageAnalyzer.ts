import type { ImageDiagnostics, MediaType } from '../types/playground'

const CORNER_SAMPLE_SIZE = 8

const IMAGE_EXTENSIONS = new Set(['png', 'jpg', 'jpeg', 'webp', 'gif', 'apng', 'svg', 'avif', 'bmp'])
const VIDEO_EXTENSIONS = new Set(['mp4', 'webm', 'mov', 'm4v', 'ogv', 'ogg', 'mkv'])

function getFileExtension(name: string): string {
  const dot = name.lastIndexOf('.')
  return dot >= 0 ? name.slice(dot + 1).toLowerCase() : ''
}

export function detectFileMediaType(file: File): MediaType | null {
  if (file.type.startsWith('video/')) return 'video'
  if (file.type.startsWith('image/')) return 'image'

  const ext = getFileExtension(file.name)
  if (VIDEO_EXTENSIONS.has(ext)) return 'video'
  if (IMAGE_EXTENSIONS.has(ext)) return 'image'
  return null
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (value: number) => Math.max(0, Math.min(255, Math.round(value))).toString(16).padStart(2, '0')
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`
}

/**
 * Exact port of Modrinth's `detectTransparentCorners` from Avatar.vue:
 * samples an 8x8 square in all four corners and returns true iff every sampled pixel has alpha === 0.
 * Works for both HTMLImageElement and HTMLVideoElement (e.g. WebM with VP9/VP8 alpha channel).
 */
function detectModrinthTransparentCorners(
  source: HTMLImageElement | HTMLVideoElement,
  width: number,
  height: number,
): boolean {
  if (width < CORNER_SAMPLE_SIZE || height < CORNER_SAMPLE_SIZE) return false

  const canvas = document.createElement('canvas')
  canvas.width = CORNER_SAMPLE_SIZE * 2
  canvas.height = CORNER_SAMPLE_SIZE * 2
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return false

  const right = width - CORNER_SAMPLE_SIZE
  const bottom = height - CORNER_SAMPLE_SIZE

  try {
    ctx.drawImage(source, 0, 0, CORNER_SAMPLE_SIZE, CORNER_SAMPLE_SIZE, 0, 0, CORNER_SAMPLE_SIZE, CORNER_SAMPLE_SIZE)
    ctx.drawImage(source, right, 0, CORNER_SAMPLE_SIZE, CORNER_SAMPLE_SIZE, CORNER_SAMPLE_SIZE, 0, CORNER_SAMPLE_SIZE, CORNER_SAMPLE_SIZE)
    ctx.drawImage(source, 0, bottom, CORNER_SAMPLE_SIZE, CORNER_SAMPLE_SIZE, 0, CORNER_SAMPLE_SIZE, CORNER_SAMPLE_SIZE, CORNER_SAMPLE_SIZE)
    ctx.drawImage(source, right, bottom, CORNER_SAMPLE_SIZE, CORNER_SAMPLE_SIZE, CORNER_SAMPLE_SIZE, CORNER_SAMPLE_SIZE, CORNER_SAMPLE_SIZE, CORNER_SAMPLE_SIZE)

    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data
    for (let alpha = 3; alpha < pixels.length; alpha += 4) {
      if (pixels[alpha] !== 0) return false
    }
    return true
  } catch {
    return false
  }
}

function sampleTransparencyAndColor(
  source: HTMLImageElement | HTMLVideoElement,
): { hasTransparency: boolean; dominantColor: string } {
  const sampleSize = 48
  const canvas = document.createElement('canvas')
  canvas.width = sampleSize
  canvas.height = sampleSize
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return { hasTransparency: false, dominantColor: '#3b82f6' }

  try {
    ctx.drawImage(source, 0, 0, sampleSize, sampleSize)
    const data = ctx.getImageData(0, 0, sampleSize, sampleSize).data

    let hasTransparency = false
    let rSum = 0
    let gSum = 0
    let bSum = 0
    let weightSum = 0

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i]
      const g = data[i + 1]
      const b = data[i + 2]
      const a = data[i + 3]

      if (a < 250) hasTransparency = true
      if (a < 30) continue

      const max = Math.max(r, g, b)
      const min = Math.min(r, g, b)
      const saturation = max === 0 ? 0 : (max - min) / max
      const weight = (a / 255) * (0.35 + saturation * 1.65)

      rSum += r * weight
      gSum += g * weight
      bSum += b * weight
      weightSum += weight
    }

    const dominantColor =
      weightSum > 0 ? rgbToHex(rSum / weightSum, gSum / weightSum, bSum / weightSum) : '#2e5d4b'

    return { hasTransparency, dominantColor }
  } catch {
    return { hasTransparency: false, dominantColor: '#2e5d4b' }
  }
}

export function analyzeImageSource(
  src: string,
  fileSizeBytes: number | null,
  mimeType: string,
): Promise<ImageDiagnostics> {
  const load = (useCrossOrigin: boolean): Promise<ImageDiagnostics | null> =>
    new Promise((resolve) => {
      const img = new Image()
      if (useCrossOrigin) img.crossOrigin = 'anonymous'
      img.onload = () => {
        const width = img.naturalWidth || 0
        const height = img.naturalHeight || 0
        const aspectRatio = height > 0 ? width / height : 1
        const isSquare = width > 0 && height > 0 && Math.abs(aspectRatio - 1) < 0.015
        const hasTransparentCorners = useCrossOrigin
          ? detectModrinthTransparentCorners(img, width, height)
          : false
        const { hasTransparency, dominantColor } = useCrossOrigin
          ? sampleTransparencyAndColor(img)
          : { hasTransparency: false, dominantColor: '#2e5d4b' }

        resolve({
          width,
          height,
          aspectRatio,
          isSquare,
          fileSizeBytes,
          mimeType,
          hasTransparency,
          hasTransparentCorners,
          isAutoPixelatedOnModrinth: width > 0 && width < 32,
          dominantColor,
        })
      }
      img.onerror = () => resolve(null)
      img.src = src
    })

  return load(true).then((result) => {
    if (result) return result
    if (/^https?:\/\//i.test(src)) {
      return load(false).then(
        (fallbackResult) =>
          fallbackResult ?? {
            width: 0,
            height: 0,
            aspectRatio: 1,
            isSquare: true,
            fileSizeBytes,
            mimeType,
            hasTransparency: false,
            hasTransparentCorners: false,
            isAutoPixelatedOnModrinth: false,
            dominantColor: '#2e5d4b',
          },
      )
    }
    return {
      width: 0,
      height: 0,
      aspectRatio: 1,
      isSquare: true,
      fileSizeBytes,
      mimeType,
      hasTransparency: false,
      hasTransparentCorners: false,
      isAutoPixelatedOnModrinth: false,
      dominantColor: '#2e5d4b',
    }
  })
}

export function analyzeVideoSource(
  src: string,
  fileSizeBytes: number | null,
  mimeType: string,
): Promise<ImageDiagnostics> {
  return new Promise((resolve) => {
    const video = document.createElement('video')
    video.muted = true
    video.playsInline = true
    video.preload = 'auto'
    video.crossOrigin = 'anonymous'

    let settled = false
    const finish = (diag: ImageDiagnostics) => {
      if (settled) return
      settled = true
      window.clearTimeout(timeoutId)
      video.pause()
      video.removeAttribute('src')
      video.load()
      resolve(diag)
    }

    const fallback = (): ImageDiagnostics => ({
      width: video.videoWidth || 0,
      height: video.videoHeight || 0,
      aspectRatio:
        video.videoWidth > 0 && video.videoHeight > 0 ? video.videoWidth / video.videoHeight : 1,
      isSquare:
        video.videoWidth > 0 &&
        video.videoHeight > 0 &&
        Math.abs(video.videoWidth / video.videoHeight - 1) < 0.015,
      fileSizeBytes,
      mimeType: mimeType || 'video/mp4',
      hasTransparency: false,
      hasTransparentCorners: false,
      isAutoPixelatedOnModrinth: video.videoWidth > 0 && video.videoWidth < 32,
      dominantColor: '#2e5d4b',
      durationSec: Number.isFinite(video.duration) ? video.duration : undefined,
    })

    const sampleFrame = () => {
      const width = video.videoWidth || 0
      const height = video.videoHeight || 0
      const aspectRatio = height > 0 ? width / height : 1
      const isSquare = width > 0 && height > 0 && Math.abs(aspectRatio - 1) < 0.015
      const hasTransparentCorners = detectModrinthTransparentCorners(video, width, height)
      const { hasTransparency, dominantColor } = sampleTransparencyAndColor(video)
      const durationSec = Number.isFinite(video.duration) ? video.duration : undefined

      finish({
        width,
        height,
        aspectRatio,
        isSquare,
        fileSizeBytes,
        mimeType: mimeType || 'video/mp4',
        hasTransparency,
        hasTransparentCorners,
        isAutoPixelatedOnModrinth: width > 0 && width < 32,
        dominantColor,
        durationSec,
      })
    }

    const timeoutId = window.setTimeout(() => finish(fallback()), 3500)

    video.onloadeddata = () => {
      // Sample slightly into the clip if possible so fade-ins don't appear solid black
      const seekTarget = Number.isFinite(video.duration) && video.duration > 0.25 ? Math.min(0.15, video.duration * 0.2) : 0
      if (seekTarget > 0) {
        video.onseeked = sampleFrame
        try {
          video.currentTime = seekTarget
        } catch {
          sampleFrame()
        }
      } else {
        sampleFrame()
      }
    }

    video.onerror = () => finish(fallback())
    video.src = src
  })
}

export function formatBytes(bytes: number | null): string {
  if (bytes === null) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KiB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MiB`
}

export function formatDuration(seconds?: number): string {
  if (seconds === undefined || !Number.isFinite(seconds)) return '—'
  if (seconds < 10) return `${seconds.toFixed(1)}s`
  return `${Math.round(seconds)}s`
}

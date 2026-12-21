import { DEFAULT_MOD_METADATA } from '../data/demoAssets'
import type { MediaAsset } from '../types/playground'

const MIME_TO_EXT: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/apng': 'apng',
  'image/svg+xml': 'svg',
  'image/avif': 'avif',
  'image/bmp': 'bmp',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov',
  'video/ogg': 'ogv',
}

function sanitizeFilenamePart(value: string): string {
  return value
    .trim()
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, '')
    .replace(/\s+/g, '-')
    .slice(0, 48)
}

function resolveExtension(asset: MediaAsset): string {
  const dotIdx = asset.name.lastIndexOf('.')
  if (dotIdx > 0 && dotIdx < asset.name.length - 1) {
    const ext = asset.name.slice(dotIdx + 1).toLowerCase().replace(/[^a-z0-9]/g, '')
    if (ext.length >= 2 && ext.length <= 5) return ext
  }

  const mime = asset.diagnostics.mimeType.toLowerCase().split(';')[0].trim()
  if (MIME_TO_EXT[mime]) return MIME_TO_EXT[mime]

  const fromMime = mime.split('/')[1]?.split('+')[0]?.replace(/[^a-z0-9]/g, '')
  if (fromMime && fromMime.length >= 2 && fromMime.length <= 5) return fromMime

  return asset.mediaType === 'video' ? 'mp4' : 'png'
}

function isGenericAssetName(name: string): boolean {
  return /^(shared-|url-)?(icon|banner|pasted-image|pasted-video)(\.[a-z0-9]+)?$/i.test(name.trim())
}

export function resolveDownloadFilename(
  asset: MediaAsset,
  kind: 'icon' | 'banner',
  projectTitle?: string,
): string {
  const ext = resolveExtension(asset)
  const trimmedName = asset.name.trim()

  if (trimmedName && !isGenericAssetName(trimmedName)) {
    const sanitized = trimmedName.replace(/[<>:"/\\|?*\x00-\x1f]/g, '').trim()
    if (sanitized) {
      return /\.[a-z0-9]{2,5}$/i.test(sanitized) ? sanitized : `${sanitized}.${ext}`
    }
  }

  const cleanTitle =
    projectTitle && projectTitle.trim() !== DEFAULT_MOD_METADATA.title
      ? sanitizeFilenamePart(projectTitle)
      : ''

  return cleanTitle ? `${cleanTitle}-${kind}.${ext}` : `${kind}.${ext}`
}

function triggerAnchorDownload(href: string, filename: string): void {
  const anchor = document.createElement('a')
  anchor.href = href
  anchor.download = filename
  anchor.rel = 'noopener'
  document.body.appendChild(anchor)
  anchor.click()
  document.body.removeChild(anchor)
}

export async function downloadMediaAsset(
  asset: MediaAsset,
  kind: 'icon' | 'banner',
  projectTitle?: string,
): Promise<'downloaded' | 'opened'> {
  const filename = resolveDownloadFilename(asset, kind, projectTitle)

  if (asset.src.startsWith('blob:') || asset.src.startsWith('data:')) {
    triggerAnchorDownload(asset.src, filename)
    return 'downloaded'
  }

  if (/^https?:\/\//i.test(asset.src)) {
    try {
      const response = await fetch(asset.src)
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const blob = await response.blob()
      const objectUrl = URL.createObjectURL(blob)
      triggerAnchorDownload(objectUrl, filename)
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500)
      return 'downloaded'
    } catch {
      window.open(asset.src, '_blank', 'noopener,noreferrer')
      return 'opened'
    }
  }

  triggerAnchorDownload(asset.src, filename)
  return 'downloaded'
}

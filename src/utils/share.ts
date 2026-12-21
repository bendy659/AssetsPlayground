import { DEFAULT_MOD_METADATA } from '../data/demoAssets'
import type { AppTheme, MediaAsset, MediaType, ModMetadata, Platform } from '../types/playground'
import { analyzeImageSource, analyzeVideoSource } from './imageAnalyzer'

export const PRESET_FILE_EXTENSION = '.assetsplay'
export type ShareTtlDays = 1 | 7 | 30

const MAX_CLOUDFLARE_PAYLOAD_BYTES = 12 * 1024 * 1024 // 12 MiB safe limit for Worker + KV (25 MiB KV cap)
const SHARE_FETCH_TIMEOUT_MS = 10_000

const VALID_PLATFORMS = new Set<Platform>(['modrinth', 'curseforge', 'youtube', 'discord', 'telegram'])

export interface SharedScenePayload {
  icon?: string
  banner?: string
  title?: string
  description?: string
  author?: string
}

export interface LoadedSharedScene {
  metadata: ModMetadata
  icon: MediaAsset | null
  banner: MediaAsset | null
}

export interface DirectUrlShareParams {
  iconUrl: string | null
  bannerUrl: string | null
  platform: Platform | null
  theme: AppTheme | null
  metadataPatch: Partial<ModMetadata>
}

export function isPresetFile(file: File): boolean {
  return file.name.toLowerCase().endsWith(PRESET_FILE_EXTENSION)
}

export function normalizeApiUrl(raw: string): string {
  return raw.trim().replace(/\/+$/, '')
}

const DEFAULT_SHARE_API_URL =
  'https://assets-playground-share.assets-playground-share-worker.workers.dev'

export function getConfiguredShareApiUrl(): string {
  const envUrl = import.meta.env.VITE_SHARE_API_URL as string | undefined
  return envUrl ? normalizeApiUrl(envUrl) : DEFAULT_SHARE_API_URL
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result)
      } else {
        reject(new Error('Не удалось закодировать файл'))
      }
    }
    reader.onerror = () => reject(new Error('Ошибка чтения файла'))
    reader.readAsDataURL(blob)
  })
}

async function serializeAssetSource(asset: MediaAsset): Promise<string> {
  if (asset.src.startsWith('data:') || /^https?:\/\//i.test(asset.src)) {
    return asset.src
  }
  const response = await fetch(asset.src)
  if (!response.ok) {
    throw new Error(`Не удалось прочитать файл "${asset.name}"`)
  }
  const blob = await response.blob()
  return blobToDataUrl(blob)
}

export async function buildSharedScenePayload(params: {
  metadata: ModMetadata
  icon: MediaAsset | null
  banner: MediaAsset | null
}): Promise<SharedScenePayload> {
  const [iconSource, bannerSource] = await Promise.all([
    params.icon ? serializeAssetSource(params.icon) : Promise.resolve(undefined),
    params.banner ? serializeAssetSource(params.banner) : Promise.resolve(undefined),
  ])

  const title = params.metadata.title.trim()
  const description = params.metadata.summary.trim()
  const author = params.metadata.author.trim()

  return {
    ...(iconSource ? { icon: iconSource } : {}),
    ...(bannerSource ? { banner: bannerSource } : {}),
    ...(title && title !== DEFAULT_MOD_METADATA.title ? { title } : {}),
    ...(description && description !== DEFAULT_MOD_METADATA.summary ? { description } : {}),
    ...(author && author !== DEFAULT_MOD_METADATA.author ? { author } : {}),
  }
}

function escapeTextValue(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n')
}

function unescapeTextValue(value: string): string {
  const unquoted =
    (value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))
      ? value.slice(1, -1)
      : value
  return unquoted.replace(/\\n/g, '\n').replace(/\\\\/g, '\\')
}

export function serializePresetText(payload: SharedScenePayload): string {
  const lines: string[] = []

  if (payload.icon) lines.push(`icon: ${payload.icon}`)
  if (payload.banner) lines.push(`banner: ${payload.banner}`)
  if (payload.title) lines.push(`title: ${escapeTextValue(payload.title)}`)
  if (payload.description) lines.push(`description: ${escapeTextValue(payload.description)}`)
  if (payload.author) lines.push(`author: ${escapeTextValue(payload.author)}`)

  return `${lines.join('\n')}\n`
}

function isValidPlatform(value: unknown): value is Platform {
  return typeof value === 'string' && VALID_PLATFORMS.has(value as Platform)
}

function isValidTheme(value: unknown): value is AppTheme {
  return value === 'dark' || value === 'light'
}

function normalizeDataUrl(raw: string): string {
  const trimmed = raw.trim()
  if (trimmed.startsWith('data:')) return trimmed
  if (trimmed.startsWith('base64=')) {
    return `data:image/png;base64,${trimmed.slice('base64='.length).trim()}`
  }
  return trimmed
}

function parseYamlLikePreset(text: string): SharedScenePayload {
  const map: Record<string, string> = {}

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line || line.startsWith('#')) continue

    const colonIdx = line.indexOf(':')
    const eqIdx = line.indexOf('=')
    let sepIdx = -1
    if (colonIdx > 0 && (eqIdx === -1 || colonIdx < eqIdx)) {
      sepIdx = colonIdx
    } else if (eqIdx > 0) {
      sepIdx = eqIdx
    }

    if (sepIdx <= 0) continue
    const key = line.slice(0, sepIdx).trim().toLowerCase()
    const value = line.slice(sepIdx + 1).trim()
    if (key) map[key] = value
  }

  const iconRaw = map.icon ?? map.image
  const bannerRaw = map.banner

  if (!iconRaw && !bannerRaw && !map.title && !map.description && !map.desciption && !map.author) {
    throw new Error('Файл повреждён или не является пресетом .assetsplay')
  }

  const descRaw = map.description ?? map.desciption ?? map.summary

  return {
    ...(iconRaw ? { icon: normalizeDataUrl(iconRaw) } : {}),
    ...(bannerRaw ? { banner: normalizeDataUrl(bannerRaw) } : {}),
    ...(map.title ? { title: unescapeTextValue(map.title) } : {}),
    ...(descRaw ? { description: unescapeTextValue(descRaw) } : {}),
    ...(map.author ? { author: unescapeTextValue(map.author) } : {}),
  }
}

function parseLegacyJsonPreset(raw: unknown): SharedScenePayload {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Неверный формат файла пресета')
  }
  const obj = raw as {
    title?: unknown
    description?: unknown
    author?: unknown
    metadata?: { title?: unknown; summary?: unknown; author?: unknown }
    icon?: unknown
    banner?: unknown
  }

  const extractDataUrl = (val: unknown): string | undefined => {
    if (typeof val === 'string' && val.trim()) return normalizeDataUrl(val)
    if (val && typeof val === 'object' && typeof (val as { dataUrl?: unknown }).dataUrl === 'string') {
      return normalizeDataUrl((val as { dataUrl: string }).dataUrl)
    }
    return undefined
  }

  const icon = extractDataUrl(obj.icon)
  const banner = extractDataUrl(obj.banner)
  const title =
    typeof obj.title === 'string'
      ? obj.title
      : typeof obj.metadata?.title === 'string'
        ? obj.metadata.title
        : undefined
  const description =
    typeof obj.description === 'string'
      ? obj.description
      : typeof obj.metadata?.summary === 'string'
        ? obj.metadata.summary
        : undefined
  const author =
    typeof obj.author === 'string'
      ? obj.author
      : typeof obj.metadata?.author === 'string'
        ? obj.metadata.author
        : undefined

  return {
    ...(icon ? { icon } : {}),
    ...(banner ? { banner } : {}),
    ...(title ? { title } : {}),
    ...(description ? { description } : {}),
    ...(author ? { author } : {}),
  }
}

async function dataUrlToMediaAsset(dataUrl: string, prefix: string): Promise<MediaAsset> {
  if (!dataUrl.startsWith('data:')) {
    throw new Error('Некорректный формат изображения в пресете')
  }

  const response = await fetch(dataUrl)
  if (!response.ok) {
    throw new Error('Не удалось декодировать изображение из пресета')
  }

  const blob = await response.blob()
  const mimeMatch = /^data:([^;,]+)/i.exec(dataUrl)
  const mimeType = mimeMatch?.[1] || blob.type || 'image/png'
  const mediaType: MediaType = mimeType.startsWith('video/') ? 'video' : 'image'
  const ext = mimeType.split('/')[1]?.split('+')[0] || (mediaType === 'video' ? 'mp4' : 'png')

  const objectUrl = URL.createObjectURL(blob)
  const diagnostics =
    mediaType === 'video'
      ? await analyzeVideoSource(objectUrl, blob.size, mimeType)
      : await analyzeImageSource(objectUrl, blob.size, mimeType)

  return {
    id: `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: `${prefix}.${ext}`,
    src: objectUrl,
    mediaType,
    diagnostics,
  }
}

async function hydrateAssetSource(source: string, prefix: string): Promise<MediaAsset> {
  if (/^https?:\/\//i.test(source)) {
    return createMediaAssetFromExternalUrl(source, prefix)
  }
  return dataUrlToMediaAsset(source, prefix)
}

export async function parseAndHydratePresetText(text: string): Promise<LoadedSharedScene> {
  const trimmed = text.trim()
  let payload: SharedScenePayload

  if (trimmed.startsWith('{')) {
    try {
      payload = parseLegacyJsonPreset(JSON.parse(trimmed))
    } catch {
      throw new Error('Файл повреждён или не является пресетом .assetsplay')
    }
  } else {
    payload = parseYamlLikePreset(trimmed)
  }

  const [icon, banner] = await Promise.all([
    payload.icon ? hydrateAssetSource(payload.icon, 'shared-icon') : Promise.resolve(null),
    payload.banner ? hydrateAssetSource(payload.banner, 'shared-banner') : Promise.resolve(null),
  ])

  return {
    metadata: {
      ...DEFAULT_MOD_METADATA,
      ...(payload.title ? { title: payload.title } : {}),
      ...(payload.description ? { summary: payload.description } : {}),
      ...(payload.author ? { author: payload.author } : {}),
    },
    icon,
    banner,
  }
}

function makeSafeFilename(title?: string): string {
  const cleaned = (title ?? '')
    .trim()
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, '')
    .replace(/\s+/g, '-')
    .slice(0, 48)
  return cleaned || 'asset'
}

export function downloadPresetFile(payload: SharedScenePayload): { filename: string; bytes: number } {
  const content = serializePresetText(payload)
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const filename = `${makeSafeFilename(payload.title)}${PRESET_FILE_EXTENSION}`

  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  document.body.removeChild(anchor)
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)

  return { filename, bytes: blob.size }
}

export async function readPresetFile(file: File): Promise<LoadedSharedScene> {
  const text = await file.text()
  return parseAndHydratePresetText(text)
}

export interface UploadShareResult {
  id: string
  shareUrl: string
  expiresInDays: number
}

export async function uploadShareToCloudflare(
  payload: SharedScenePayload,
  ttlDays: ShareTtlDays = 1,
): Promise<UploadShareResult> {
  const normalizedApi = getConfiguredShareApiUrl()
  if (!normalizedApi) {
    throw new Error('Онлайн-ссылки пока не подключены на сервере. Вы можете поделиться файлом .assetsplay ниже.')
  }

  const content = serializePresetText(payload)
  const byteSize = new Blob([content]).size
  if (byteSize > MAX_CLOUDFLARE_PAYLOAD_BYTES) {
    throw new Error(
      `Размер сцены (${(byteSize / (1024 * 1024)).toFixed(1)} MiB) превышает лимит ссылки (12 MiB). Сохраните сцену в файл .assetsplay.`,
    )
  }

  const controller = new AbortController()
  const timeoutId = window.setTimeout(() => controller.abort(), SHARE_FETCH_TIMEOUT_MS)

  let response: Response
  try {
    response = await fetch(`${normalizedApi}/api/shares?ttl=${ttlDays}`, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      body: content,
      signal: controller.signal,
    })
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('Cloudflare не отвечает. Возможно, нужен VPN — либо отправьте файл .assetsplay ниже.')
    }
    throw new Error('Не удалось подключиться к Cloudflare. Проверьте VPN или отправьте файл .assetsplay ниже.')
  } finally {
    window.clearTimeout(timeoutId)
  }

  if (!response.ok) {
    let message = `Ошибка сервера (${response.status})`
    try {
      const errJson = (await response.json()) as { error?: string }
      if (errJson.error) message = errJson.error
    } catch {
      // Ignore JSON parse errors
    }
    throw new Error(message)
  }

  const data = (await response.json()) as { id?: string; expiresInDays?: number }
  if (!data.id) {
    throw new Error('Сервер не вернул ID ссылки')
  }

  const baseUrl = new URL(window.location.href)
  baseUrl.search = ''
  baseUrl.hash = ''
  baseUrl.searchParams.set('s', data.id)

  return {
    id: data.id,
    shareUrl: baseUrl.toString(),
    expiresInDays: typeof data.expiresInDays === 'number' ? data.expiresInDays : ttlDays,
  }
}

export async function fetchShareFromCloudflare(
  shareId: string,
  overrideApiUrl?: string | null,
): Promise<LoadedSharedScene> {
  const apiUrl = normalizeApiUrl(overrideApiUrl || getConfiguredShareApiUrl())
  if (!apiUrl) {
    throw new Error('Не настроен адрес сервера шаринга (Cloudflare Worker).')
  }

  const controller = new AbortController()
  const timeoutId = window.setTimeout(() => controller.abort(), SHARE_FETCH_TIMEOUT_MS)

  let response: Response
  try {
    response = await fetch(`${apiUrl}/api/shares/${encodeURIComponent(shareId)}`, {
      method: 'GET',
      signal: controller.signal,
    })
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error(
        'Cloudflare не отвечает (таймаут). Возможно, у вас ограничен доступ к Cloudflare — попробуйте VPN или попросите у автора файл .assetsplay.',
      )
    }
    throw new Error(
      'Не удалось загрузить ссылку с Cloudflare. Возможно, доступ ограничен (нужен VPN) — или попросите у автора файл .assetsplay.',
    )
  } finally {
    window.clearTimeout(timeoutId)
  }

  if (response.status === 404) {
    throw new Error('Ссылка не найдена или срок её хранения истёк.')
  }

  if (!response.ok) {
    throw new Error(`Не удалось загрузить ссылку (код ${response.status}).`)
  }

  const text = await response.text()
  return parseAndHydratePresetText(text)
}

export function buildDirectUrlShareLink(params: {
  iconUrl: string
  bannerUrl: string
  platform: Platform
  theme: AppTheme
  metadata: ModMetadata
}): string {
  const url = new URL(window.location.href)
  url.search = ''
  url.hash = ''

  if (params.iconUrl.trim()) url.searchParams.set('icon', params.iconUrl.trim())
  if (params.bannerUrl.trim()) url.searchParams.set('banner', params.bannerUrl.trim())
  url.searchParams.set('platform', params.platform)
  url.searchParams.set('theme', params.theme)
  if (params.metadata.title && params.metadata.title !== DEFAULT_MOD_METADATA.title) {
    url.searchParams.set('title', params.metadata.title)
  }
  if (params.metadata.author && params.metadata.author !== DEFAULT_MOD_METADATA.author) {
    url.searchParams.set('author', params.metadata.author)
  }
  if (params.metadata.summary && params.metadata.summary !== DEFAULT_MOD_METADATA.summary) {
    url.searchParams.set('summary', params.metadata.summary)
  }

  return url.toString()
}

export function parseDirectUrlParams(search: string): DirectUrlShareParams | null {
  const params = new URLSearchParams(search)
  const iconUrl = params.get('icon')?.trim() || null
  const bannerUrl = params.get('banner')?.trim() || null

  if (!iconUrl && !bannerUrl) return null

  const rawPlatform = params.get('platform')
  const rawTheme = params.get('theme')
  const title = params.get('title')
  const author = params.get('author')
  const summary = params.get('summary')

  const metadataPatch: Partial<ModMetadata> = {}
  if (title) metadataPatch.title = title
  if (author) metadataPatch.author = author
  if (summary) metadataPatch.summary = summary

  return {
    iconUrl: iconUrl && /^https?:\/\//i.test(iconUrl) ? iconUrl : null,
    bannerUrl: bannerUrl && /^https?:\/\//i.test(bannerUrl) ? bannerUrl : null,
    platform: isValidPlatform(rawPlatform) ? rawPlatform : null,
    theme: isValidTheme(rawTheme) ? rawTheme : null,
    metadataPatch,
  }
}

function guessMediaTypeFromUrl(url: string): MediaType {
  const clean = url.split(/[?#]/)[0].toLowerCase()
  if (/\.(mp4|webm|mov|m4v|ogv|ogg)$/.test(clean)) return 'video'
  return 'image'
}

function guessNameFromUrl(url: string, fallback: string): string {
  try {
    const parsed = new URL(url)
    const segment = parsed.pathname.split('/').filter(Boolean).pop()
    if (segment) return decodeURIComponent(segment)
  } catch {
    // Ignore
  }
  return fallback
}

export async function createMediaAssetFromExternalUrl(
  url: string,
  prefix: string,
): Promise<MediaAsset> {
  const mediaType = guessMediaTypeFromUrl(url)
  const mimeType = mediaType === 'video' ? 'video/mp4' : 'image/png'
  const diagnostics =
    mediaType === 'video'
      ? await analyzeVideoSource(url, null, mimeType)
      : await analyzeImageSource(url, null, mimeType)

  return {
    id: `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: guessNameFromUrl(url, prefix === 'url-banner' ? 'banner.png' : 'icon.png'),
    src: url,
    mediaType,
    diagnostics,
  }
}

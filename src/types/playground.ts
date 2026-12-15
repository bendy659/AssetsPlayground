export type AssetCategory = 'icons' | 'banners'

export type MediaType = 'image' | 'video'

export type Platform = 'modrinth' | 'curseforge' | 'youtube' | 'discord' | 'telegram' | 'compare'

export type ModPageView = 'list' | 'grid' | 'project' | 'presets'
export type YouTubePageView = 'feed' | 'channel' | 'presets'
export type DiscordPageView = 'workspace' | 'profile' | 'presets'
export type TelegramPageView = 'workspace' | 'info' | 'presets'

export type PageView = ModPageView

export type ModrinthTheme = 'dark' | 'light' | 'oled' | 'retro'
export type CurseForgeTheme = 'dark' | 'app-dark' | 'light'
export type YouTubeTheme = 'dark' | 'light'
export type DiscordTheme = 'dark' | 'onyx' | 'light'
export type TelegramTheme = 'dark' | 'tinted' | 'light'

export type DiscordStatus = 'online' | 'idle' | 'dnd' | 'offline'

export type ViewportWidth = 'desktop' | 'tablet' | 'mobile'

export type RenderingMode = 'auto' | 'pixelated' | 'smooth'

export type TransparentPaddingMode = 'auto' | 'on' | 'off'

export type CurseForgeFitMode = 'cover' | 'contain'

export interface YouTubeSlotAssignments {
  avatarId: string | null
  bannerId: string | null
  thumbId: string | null
  shortId: string | null
}

export interface ImageDiagnostics {
  width: number
  height: number
  aspectRatio: number
  isSquare: boolean
  fileSizeBytes: number | null
  mimeType: string
  hasTransparency: boolean
  hasTransparentCorners: boolean
  isAutoPixelatedOnModrinth: boolean
  dominantColor: string
  durationSec?: number
}

export interface IconAsset {
  id: string
  name: string
  src: string
  mediaType: MediaType
  isDemo?: boolean
  diagnostics: ImageDiagnostics
}

export interface ModMetadata {
  title: string
  author: string
  summary: string
  downloads: string
  followers: string
  updatedLabel: string
  loaders: string[]
  categories: string[]
  environment: 'Client & server' | 'Client' | 'Server'
}

export interface PreviewSettings {
  modrinthTheme: ModrinthTheme
  curseForgeTheme: CurseForgeTheme
  youtubeTheme: YouTubeTheme
  discordTheme: DiscordTheme
  telegramTheme: TelegramTheme
  discordStatus: DiscordStatus
  viewport: ViewportWidth
  rendering: RenderingMode
  modrinthPadCorners: TransparentPaddingMode
  curseForgeFit: CurseForgeFitMode
  showSpecs: boolean
  showSafeZone: boolean
  showCheckerboard: boolean
  compareAllUploadedInList: boolean
  userCardPosition: 0 | 1 | 2
  videoPlaying: boolean
  videoPlaybackRate: number
}

export interface IconPresetSpec {
  id: string
  platform: 'modrinth' | 'curseforge' | 'youtube' | 'discord' | 'telegram'
  name: string
  context: string
  sizePx: number
  radiusCss: string
  radiusPxLabel: string
  objectFit: 'contain' | 'cover'
  hasShadow: boolean
  outlineDesc: string
  note?: string
}

export interface NeighborMod {
  id: string
  title: string
  author: string
  summary: string
  downloads: string
  followers: string
  updatedLabel: string
  loaders: string[]
  categories: string[]
  environment: 'Client & server' | 'Client' | 'Server'
  color: string
  iconSrc: string
  fileSizeLabel: string
  mcVersion: string
}

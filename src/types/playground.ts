export type MediaType = 'image' | 'video'

export type Platform = 'modrinth' | 'curseforge' | 'youtube' | 'discord' | 'telegram'

export type AppTheme = 'dark' | 'light'

export type DiscordStatus = 'online' | 'idle' | 'dnd' | 'offline'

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

export interface MediaAsset {
  id: string
  name: string
  src: string
  mediaType: MediaType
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

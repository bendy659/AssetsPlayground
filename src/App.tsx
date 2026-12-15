import { useCallback, useEffect, useMemo, useState } from 'react'
import { Upload } from 'lucide-react'
import { CurseForgePreview } from './components/curseforge/CurseForgePreview'
import { DiscordPreview } from './components/discord/DiscordPreview'
import { ModrinthPreview } from './components/modrinth/ModrinthPreview'
import { BottomDock } from './components/shell/BottomDock'
import { OnboardingScreen } from './components/shell/OnboardingScreen'
import { SettingsDrawer } from './components/shell/SettingsDrawer'
import { TelegramPreview } from './components/telegram/TelegramPreview'
import { YouTubePreview } from './components/youtube/YouTubePreview'
import { createFallbackAvatar, DEFAULT_MOD_METADATA } from './data/demoAssets'
import type { AppTheme, MediaAsset, ModMetadata, Platform } from './types/playground'
import { analyzeImageSource, analyzeVideoSource, detectFileMediaType } from './utils/imageAnalyzer'

const STORAGE_META_KEY = 'images-playground-meta-v1'
const STORAGE_THEME_KEY = 'images-playground-theme-v3'

function loadStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return { ...fallback, ...JSON.parse(raw) }
  } catch {
    return fallback
  }
}

function loadStoredTheme(): AppTheme {
  try {
    const raw = localStorage.getItem(STORAGE_THEME_KEY)
    return raw === 'light' ? 'light' : 'dark'
  } catch {
    return 'dark'
  }
}

export function App() {
  const [hasEnteredPreview, setHasEnteredPreview] = useState(false)
  const [justEntered, setJustEntered] = useState(false)
  const [platform, setPlatform] = useState<Platform>('modrinth')
  const [theme, setTheme] = useState<AppTheme>(loadStoredTheme)
  const [settingsOpen, setSettingsOpen] = useState(false)

  const [icons, setIcons] = useState<MediaAsset[]>([])
  const [activeIconId, setActiveIconId] = useState<string | null>(null)

  const [banners, setBanners] = useState<MediaAsset[]>([])
  const [activeBannerId, setActiveBannerId] = useState<string | null>(null)

  const [metadata, setMetadata] = useState<ModMetadata>(() =>
    loadStoredJson(STORAGE_META_KEY, DEFAULT_MOD_METADATA),
  )
  const [isWindowDragging, setIsWindowDragging] = useState(false)

  const activeBanner = useMemo(
    () => banners.find((item) => item.id === activeBannerId) ?? banners[0] ?? null,
    [banners, activeBannerId],
  )

  const fallbackAvatar = useMemo(
    () => createFallbackAvatar(metadata.title, activeBanner?.diagnostics.dominantColor ?? '#38bdf8'),
    [metadata.title, activeBanner?.diagnostics.dominantColor],
  )

  const activeIcon = useMemo(
    () => icons.find((item) => item.id === activeIconId) ?? icons[0] ?? fallbackAvatar,
    [icons, activeIconId, fallbackAvatar],
  )

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_META_KEY, JSON.stringify(metadata))
    } catch {
      // Ignore storage quota errors
    }
  }, [metadata])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme)
    } catch {
      // Ignore storage quota errors
    }
  }, [theme])

  const ingestFiles = useCallback(
    async (files: FileList | File[], target: 'icon' | 'banner' | 'auto') => {
      const entries = Array.from(files)
        .map((file) => ({ file, mediaType: detectFileMediaType(file) }))
        .filter((entry): entry is { file: File; mediaType: 'image' | 'video' } => entry.mediaType !== null)

      if (entries.length === 0) return

      const createdIcons: MediaAsset[] = []
      const createdBanners: MediaAsset[] = []

      for (const { file, mediaType } of entries) {
        const url = URL.createObjectURL(file)
        const diagnostics =
          mediaType === 'video'
            ? await analyzeVideoSource(url, file.size, file.type)
            : await analyzeImageSource(url, file.size, file.type)

        const asset: MediaAsset = {
          id: `upload-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: file.name || (mediaType === 'video' ? 'pasted-video.mp4' : 'pasted-image.png'),
          src: url,
          mediaType,
          diagnostics,
        }

        const resolvedTarget =
          target === 'auto'
            ? diagnostics.aspectRatio > 1.45
              ? 'banner'
              : 'icon'
            : target

        if (resolvedTarget === 'banner') {
          createdBanners.push(asset)
        } else {
          createdIcons.push(asset)
        }
      }

      if (createdIcons.length > 0) {
        setIcons((prev) => [...createdIcons, ...prev])
        setActiveIconId(createdIcons[0].id)
      }
      if (createdBanners.length > 0) {
        setBanners((prev) => [...createdBanners, ...prev])
        setActiveBannerId(createdBanners[0].id)
      }
    },
    [],
  )

  const handleUploadIcons = useCallback(
    (files: FileList | File[]) => {
      void ingestFiles(files, 'icon')
    },
    [ingestFiles],
  )

  const handleUploadBanners = useCallback(
    (files: FileList | File[]) => {
      void ingestFiles(files, 'banner')
    },
    [ingestFiles],
  )

  const handleRemoveIcon = (id: string) => {
    setIcons((prev) => {
      const target = prev.find((item) => item.id === id)
      if (target && target.src.startsWith('blob:')) URL.revokeObjectURL(target.src)
      const next = prev.filter((item) => item.id !== id)
      if (activeIconId === id) setActiveIconId(next[0]?.id ?? null)
      return next
    })
  }

  const handleRemoveBanner = (id: string) => {
    setBanners((prev) => {
      const target = prev.find((item) => item.id === id)
      if (target && target.src.startsWith('blob:')) URL.revokeObjectURL(target.src)
      const next = prev.filter((item) => item.id !== id)
      if (activeBannerId === id) setActiveBannerId(next[0]?.id ?? null)
      return next
    })
  }

  const updateMetadata = (patch: Partial<ModMetadata>) => {
    setMetadata((prev) => ({ ...prev, ...patch }))
  }

  // Global clipboard paste (Ctrl+V) for media files
  useEffect(() => {
    const handlePaste = (event: ClipboardEvent) => {
      const items = event.clipboardData?.items
      if (!items) return

      const mediaFiles: File[] = []
      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/') || item.type.startsWith('video/')) {
          const file = item.getAsFile()
          if (file) mediaFiles.push(file)
        }
      }

      if (mediaFiles.length > 0) {
        event.preventDefault()
        void ingestFiles(mediaFiles, 'auto')
      }
    }

    window.addEventListener('paste', handlePaste)
    return () => window.removeEventListener('paste', handlePaste)
  }, [ingestFiles])

  // Global drag & drop fallback (specific dropzones call stopPropagation)
  useEffect(() => {
    let dragDepth = 0

    const onDragEnter = (e: DragEvent) => {
      if (!e.dataTransfer?.types.includes('Files')) return
      dragDepth += 1
      setIsWindowDragging(true)
    }
    const onDragOver = (e: DragEvent) => {
      if (!e.dataTransfer?.types.includes('Files')) return
      e.preventDefault()
    }
    const onDragLeave = () => {
      dragDepth = Math.max(0, dragDepth - 1)
      if (dragDepth === 0) setIsWindowDragging(false)
    }
    const onDrop = (e: DragEvent) => {
      e.preventDefault()
      dragDepth = 0
      setIsWindowDragging(false)
      if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
        void ingestFiles(e.dataTransfer.files, 'auto')
      }
    }

    window.addEventListener('dragenter', onDragEnter)
    window.addEventListener('dragover', onDragOver)
    window.addEventListener('dragleave', onDragLeave)
    window.addEventListener('drop', onDrop)
    return () => {
      window.removeEventListener('dragenter', onDragEnter)
      window.removeEventListener('dragover', onDragOver)
      window.removeEventListener('dragleave', onDragLeave)
      window.removeEventListener('drop', onDrop)
    }
  }, [ingestFiles])

  const handleStartPreview = () => {
    setHasEnteredPreview(true)
    setJustEntered(true)
  }

  return (
    <div className="app-root" data-ui-theme={theme}>
      {!hasEnteredPreview ? (
        <OnboardingScreen
          icons={icons}
          activeIconId={activeIconId}
          banners={banners}
          activeBannerId={activeBannerId}
          metadata={metadata}
          theme={theme}
          onUploadIcons={handleUploadIcons}
          onSelectIcon={setActiveIconId}
          onRemoveIcon={handleRemoveIcon}
          onUploadBanners={handleUploadBanners}
          onSelectBanner={setActiveBannerId}
          onRemoveBanner={handleRemoveBanner}
          onUpdateMetadata={updateMetadata}
          onChangeTheme={setTheme}
          onStartPreview={handleStartPreview}
        />
      ) : (
        <>
          <main className="platform-viewport">
            {platform === 'modrinth' && (
              <ModrinthPreview
                theme={theme}
                activeIcon={activeIcon}
                activeBanner={activeBanner}
                allIcons={icons}
                allBanners={banners}
                metadata={metadata}
              />
            )}

            {platform === 'curseforge' && (
              <CurseForgePreview
                theme={theme}
                activeIcon={activeIcon}
                activeBanner={activeBanner}
                allIcons={icons}
                allBanners={banners}
                metadata={metadata}
              />
            )}

            {platform === 'youtube' && (
              <YouTubePreview
                theme={theme}
                activeIcon={activeIcon}
                activeBanner={activeBanner}
                metadata={metadata}
              />
            )}

            {platform === 'discord' && (
              <DiscordPreview
                theme={theme}
                activeIcon={activeIcon}
                activeBanner={activeBanner}
                metadata={metadata}
              />
            )}

            {platform === 'telegram' && (
              <TelegramPreview
                theme={theme}
                activeIcon={activeIcon}
                activeBanner={activeBanner}
                metadata={metadata}
              />
            )}
          </main>

          <BottomDock
            platform={platform}
            theme={theme}
            settingsOpen={settingsOpen}
            initialPeek={justEntered}
            onSelectPlatform={(next) => {
              setPlatform(next)
              window.scrollTo({ top: 0 })
            }}
            onOpenSettings={() => setSettingsOpen(true)}
          />

          <SettingsDrawer
            open={settingsOpen}
            theme={theme}
            icons={icons}
            activeIconId={activeIconId}
            banners={banners}
            activeBannerId={activeBannerId}
            metadata={metadata}
            onClose={() => setSettingsOpen(false)}
            onChangeTheme={setTheme}
            onUploadIcons={handleUploadIcons}
            onSelectIcon={setActiveIconId}
            onRemoveIcon={handleRemoveIcon}
            onUploadBanners={handleUploadBanners}
            onSelectBanner={setActiveBannerId}
            onRemoveBanner={handleRemoveBanner}
            onUpdateMetadata={updateMetadata}
          />
        </>
      )}

      {isWindowDragging && (
        <div className="global-drop-overlay">
          <div className="global-drop-card">
            <Upload size={34} style={{ color: '#1bd96a' }} />
            <div style={{ fontSize: 18, fontWeight: 700 }}>Отпусти файл, чтобы загрузить</div>
            <div style={{ fontSize: 13, opacity: 0.72 }}>
              Квадратные файлы добавятся как иконка, широкие — как баннер
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App

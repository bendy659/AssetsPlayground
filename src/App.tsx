import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AlertCircle, FileUp, Loader2, Upload } from 'lucide-react'
import { CurseForgePreview } from './components/curseforge/CurseForgePreview'
import { DiscordPreview } from './components/discord/DiscordPreview'
import { ModrinthPreview } from './components/modrinth/ModrinthPreview'
import { BottomDock } from './components/shell/BottomDock'
import { OnboardingScreen } from './components/shell/OnboardingScreen'
import { SettingsDrawer } from './components/shell/SettingsDrawer'
import { ShareModal } from './components/shell/ShareModal'
import { TelegramPreview } from './components/telegram/TelegramPreview'
import { YouTubePreview } from './components/youtube/YouTubePreview'
import { createFallbackAvatar, DEFAULT_MOD_METADATA } from './data/demoAssets'
import type { AppTheme, MediaAsset, ModMetadata, Platform } from './types/playground'
import { analyzeImageSource, analyzeVideoSource, detectFileMediaType } from './utils/imageAnalyzer'
import { downloadMediaAsset } from './utils/download'
import {
  createMediaAssetFromExternalUrl,
  fetchShareFromCloudflare,
  isPresetFile,
  parseDirectUrlParams,
  PRESET_FILE_EXTENSION,
  readPresetFile,
  type LoadedSharedScene,
} from './utils/share'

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
  const [shareOpen, setShareOpen] = useState(false)

  const [shareLoading, setShareLoading] = useState(false)
  const [shareLoadError, setShareLoadError] = useState<string | null>(null)
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const toastTimerRef = useRef<number | null>(null)
  const fallbackPresetInputRef = useRef<HTMLInputElement | null>(null)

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

  const uploadedIcon = useMemo(
    () => icons.find((item) => item.id === activeIconId) ?? icons[0] ?? null,
    [icons, activeIconId],
  )

  const activeIcon = useMemo(
    () => uploadedIcon ?? fallbackAvatar,
    [uploadedIcon, fallbackAvatar],
  )

  const showToast = useCallback((message: string) => {
    setToastMessage(message)
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current)
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null)
      toastTimerRef.current = null
    }, 3400)
  }, [])

  const applySharedScene = useCallback(
    (scene: LoadedSharedScene, sourceLabel: string) => {
      setMetadata((prev) => ({ ...prev, ...scene.metadata }))

      if (scene.icon) {
        const loadedIcon = scene.icon
        setIcons((prev) => [loadedIcon, ...prev])
        setActiveIconId(loadedIcon.id)
      }
      if (scene.banner) {
        const loadedBanner = scene.banner
        setBanners((prev) => [loadedBanner, ...prev])
        setActiveBannerId(loadedBanner.id)
      }

      setShareLoadError(null)
      setHasEnteredPreview(true)
      setJustEntered(true)
      showToast(sourceLabel)
    },
    [showToast],
  )

  const handleImportPresetFile = useCallback(
    async (file: File) => {
      setShareLoading(true)
      setShareLoadError(null)
      try {
        const scene = await readPresetFile(file)
        applySharedScene(scene, `Загружен пресет ${file.name}`)
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Не удалось открыть файл пресета')
      } finally {
        setShareLoading(false)
      }
    },
    [applySharedScene, showToast],
  )

  // Load shared scene from ?s=<id> (Cloudflare) or ?icon=...&banner=... (direct URL)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const shareId = params.get('s')?.trim()
    const overrideApi = params.get('api')?.trim()

    if (shareId) {
      let cancelled = false
      setShareLoading(true)
      setShareLoadError(null)

      void fetchShareFromCloudflare(shareId, overrideApi)
        .then((scene) => {
          if (!cancelled) {
            applySharedScene(scene, 'Предпросмотр загружен по ссылке')
          }
        })
        .catch((err) => {
          if (!cancelled) {
            setShareLoadError(
              err instanceof Error ? err.message : 'Не удалось загрузить сцену по ссылке.',
            )
          }
        })
        .finally(() => {
          if (!cancelled) setShareLoading(false)
        })

      return () => {
        cancelled = true
      }
    }

    const directParams = parseDirectUrlParams(window.location.search)
    if (directParams) {
      let cancelled = false
      setShareLoading(true)

      void Promise.all([
        directParams.iconUrl
          ? createMediaAssetFromExternalUrl(directParams.iconUrl, 'url-icon')
          : Promise.resolve(null),
        directParams.bannerUrl
          ? createMediaAssetFromExternalUrl(directParams.bannerUrl, 'url-banner')
          : Promise.resolve(null),
      ])
        .then(([icon, banner]) => {
          if (cancelled) return
          if (directParams.platform) setPlatform(directParams.platform)
          if (directParams.theme) setTheme(directParams.theme)
          applySharedScene(
            {
              metadata: { ...DEFAULT_MOD_METADATA, ...directParams.metadataPatch },
              icon,
              banner,
            },
            'Предпросмотр загружен по прямой ссылке',
          )
        })
        .finally(() => {
          if (!cancelled) setShareLoading(false)
        })

      return () => {
        cancelled = true
      }
    }
  }, [])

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
      const fileList = Array.from(files)
      const presetFile = fileList.find(isPresetFile)
      if (presetFile) {
        await handleImportPresetFile(presetFile)
        return
      }

      const entries = fileList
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
    [handleImportPresetFile],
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

  const ingestUrl = useCallback(
    async (rawUrl: string, target: 'icon' | 'banner' | 'auto') => {
      const trimmed = rawUrl.trim()
      if (!/^https?:\/\//i.test(trimmed)) {
        showToast('Укажите корректную ссылку, начинающуюся с http:// или https://')
        return
      }

      const asset = await createMediaAssetFromExternalUrl(trimmed, target === 'banner' ? 'url-banner' : 'url-icon')
      const resolvedTarget =
        target === 'auto'
          ? asset.diagnostics.aspectRatio > 1.45
            ? 'banner'
            : 'icon'
          : target

      if (resolvedTarget === 'banner') {
        setBanners((prev) => [asset, ...prev])
        setActiveBannerId(asset.id)
        showToast('Баннер загружен по ссылке')
      } else {
        setIcons((prev) => [asset, ...prev])
        setActiveIconId(asset.id)
        showToast('Иконка загружена по ссылке')
      }
    },
    [showToast],
  )

  const handleAddIconUrl = useCallback(
    (url: string) => {
      void ingestUrl(url, 'icon')
    },
    [ingestUrl],
  )

  const handleAddBannerUrl = useCallback(
    (url: string) => {
      void ingestUrl(url, 'banner')
    },
    [ingestUrl],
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

  const handleDownloadIcon = useCallback(async () => {
    if (!uploadedIcon) return
    const result = await downloadMediaAsset(uploadedIcon, 'icon', metadata.title)
    showToast(
      result === 'downloaded'
        ? 'Иконка скачана'
        : 'Иконка открыта в новой вкладке (сервер ограничивает прямое скачивание)',
    )
  }, [uploadedIcon, metadata.title, showToast])

  const handleDownloadBanner = useCallback(async () => {
    if (!activeBanner) return
    const result = await downloadMediaAsset(activeBanner, 'banner', metadata.title)
    showToast(
      result === 'downloaded'
        ? 'Баннер скачан'
        : 'Баннер открыт в новой вкладке (сервер ограничивает прямое скачивание)',
    )
  }, [activeBanner, metadata.title, showToast])

  const handleDownloadAll = useCallback(async () => {
    if (!uploadedIcon && !activeBanner) return
    if (uploadedIcon) {
      await downloadMediaAsset(uploadedIcon, 'icon', metadata.title)
    }
    if (activeBanner) {
      if (uploadedIcon) {
        await new Promise((resolve) => window.setTimeout(resolve, 180))
      }
      await downloadMediaAsset(activeBanner, 'banner', metadata.title)
    }
    showToast(
      uploadedIcon && activeBanner
        ? 'Иконка и баннер скачаны'
        : uploadedIcon
          ? 'Иконка скачана'
          : 'Баннер скачан',
    )
  }, [uploadedIcon, activeBanner, metadata.title, showToast])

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
          onAddIconUrl={handleAddIconUrl}
          onSelectIcon={setActiveIconId}
          onRemoveIcon={handleRemoveIcon}
          onUploadBanners={handleUploadBanners}
          onAddBannerUrl={handleAddBannerUrl}
          onSelectBanner={setActiveBannerId}
          onRemoveBanner={handleRemoveBanner}
          onUpdateMetadata={updateMetadata}
          onChangeTheme={setTheme}
          onStartPreview={handleStartPreview}
          onImportPresetFile={(file) => void handleImportPresetFile(file)}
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
            shareOpen={shareOpen}
            initialPeek={justEntered}
            uploadedIcon={uploadedIcon}
            activeBanner={activeBanner}
            onSelectPlatform={(next) => {
              setPlatform(next)
              window.scrollTo({ top: 0 })
            }}
            onOpenSettings={() => setSettingsOpen(true)}
            onOpenShare={() => setShareOpen(true)}
            onDownloadIcon={() => void handleDownloadIcon()}
            onDownloadBanner={() => void handleDownloadBanner()}
            onDownloadAll={() => void handleDownloadAll()}
          />

          <ShareModal
            open={shareOpen}
            theme={theme}
            platform={platform}
            uploadedIcon={uploadedIcon}
            activeBanner={activeBanner}
            metadata={metadata}
            onClose={() => setShareOpen(false)}
            onImportPresetFile={(file) => void handleImportPresetFile(file)}
            onNotify={showToast}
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
            onAddIconUrl={handleAddIconUrl}
            onSelectIcon={setActiveIconId}
            onRemoveIcon={handleRemoveIcon}
            onUploadBanners={handleUploadBanners}
            onAddBannerUrl={handleAddBannerUrl}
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
              Иконки, баннеры, видео или файл-пресет {PRESET_FILE_EXTENSION}
            </div>
          </div>
        </div>
      )}

      {shareLoading && (
        <div className="share-status-overlay" data-ui-theme={theme}>
          <div className="share-status-card">
            <Loader2 size={28} className="share-spin" style={{ color: 'var(--ui-accent)' }} />
            <div className="share-status-title">Загружаю предпросмотр...</div>
            <div className="share-status-desc">Подготавливаю иконку, баннер и настройки площадки</div>
          </div>
        </div>
      )}

      {shareLoadError && !shareLoading && (
        <div className="share-status-overlay" data-ui-theme={theme}>
          <div className="share-status-card">
            <AlertCircle size={30} style={{ color: '#f87171' }} />
            <div className="share-status-title">Не удалось открыть ссылку</div>
            <div className="share-status-desc">{shareLoadError}</div>
            <div className="share-status-actions">
              <button
                type="button"
                className="share-primary-btn"
                onClick={() => fallbackPresetInputRef.current?.click()}
              >
                <FileUp size={15} />
                <span>Открыть файл {PRESET_FILE_EXTENSION}</span>
              </button>
              <button
                type="button"
                className="share-secondary-btn"
                onClick={() => {
                  setShareLoadError(null)
                  const cleanUrl = new URL(window.location.href)
                  cleanUrl.search = ''
                  window.history.replaceState({}, '', cleanUrl.toString())
                }}
              >
                Перейти на главную
              </button>
              <input
                ref={fallbackPresetInputRef}
                type="file"
                accept={PRESET_FILE_EXTENSION}
                style={{ display: 'none' }}
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) void handleImportPresetFile(file)
                  e.target.value = ''
                }}
              />
            </div>
          </div>
        </div>
      )}

      {toastMessage && <div className="platform-toast">{toastMessage}</div>}
    </div>
  )
}

export default App

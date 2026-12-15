import { useCallback, useEffect, useState } from 'react'
import {
  FileText,
  LayoutGrid,
  LayoutList,
  MessageSquare,
  Monitor,
  Palette,
  PlaySquare,
  Send,
  Smartphone,
  Sparkles,
  Tablet,
  Tv,
  Upload,
  UserCircle2,
} from 'lucide-react'
import { ComparePreview } from './components/compare/ComparePreview'
import { CurseForgePreview } from './components/curseforge/CurseForgePreview'
import { DiscordPreview } from './components/discord/DiscordPreview'
import { ModrinthPreview } from './components/modrinth/ModrinthPreview'
import { ControlSidebar } from './components/shell/ControlSidebar'
import { TopBar } from './components/shell/TopBar'
import { TelegramPreview } from './components/telegram/TelegramPreview'
import { YouTubePreview } from './components/youtube/YouTubePreview'
import { buildDemoIconAssets, DEFAULT_MOD_METADATA } from './data/demoAssets'
import type {
  CurseForgeTheme,
  DiscordPageView,
  DiscordTheme,
  IconAsset,
  ModMetadata,
  ModrinthTheme,
  PageView,
  Platform,
  PreviewSettings,
  TelegramPageView,
  TelegramTheme,
  ViewportWidth,
  YouTubePageView,
  YouTubeSlotAssignments,
  YouTubeTheme,
} from './types/playground'
import { analyzeImageSource, analyzeVideoSource, detectFileMediaType } from './utils/imageAnalyzer'

const STORAGE_META_KEY = 'images-playground-meta-v1'
const STORAGE_SETTINGS_KEY = 'images-playground-settings-v2'

const DEFAULT_SETTINGS: PreviewSettings = {
  modrinthTheme: 'dark',
  curseForgeTheme: 'dark',
  youtubeTheme: 'dark',
  discordTheme: 'dark',
  telegramTheme: 'dark',
  discordStatus: 'online',
  viewport: 'desktop',
  rendering: 'auto',
  modrinthPadCorners: 'auto',
  curseForgeFit: 'cover',
  showSpecs: true,
  showSafeZone: false,
  showCheckerboard: false,
  compareAllUploadedInList: false,
  userCardPosition: 1,
  videoPlaying: true,
  videoPlaybackRate: 1,
}

const DEFAULT_YT_SLOTS: YouTubeSlotAssignments = {
  avatarId: null,
  bannerId: null,
  thumbId: null,
  shortId: null,
}

function loadStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return { ...fallback, ...JSON.parse(raw) }
  } catch {
    return fallback
  }
}

export function App() {
  const [platform, setPlatform] = useState<Platform>('modrinth')
  const [pageView, setPageView] = useState<PageView>('list')
  const [youtubeView, setYoutubeView] = useState<YouTubePageView>('feed')
  const [discordView, setDiscordView] = useState<DiscordPageView>('workspace')
  const [telegramView, setTelegramView] = useState<TelegramPageView>('workspace')
  const [youtubeSlots, setYoutubeSlots] = useState<YouTubeSlotAssignments>(DEFAULT_YT_SLOTS)

  const [assets, setAssets] = useState<IconAsset[]>(() => buildDemoIconAssets())
  const [activeAssetId, setActiveAssetId] = useState<string>('demo-aether')
  const [metadata, setMetadata] = useState<ModMetadata>(() =>
    loadStoredJson(STORAGE_META_KEY, DEFAULT_MOD_METADATA),
  )
  const [settings, setSettings] = useState<PreviewSettings>(() =>
    loadStoredJson(STORAGE_SETTINGS_KEY, DEFAULT_SETTINGS),
  )
  const [isWindowDragging, setIsWindowDragging] = useState(false)

  const activeAsset = assets.find((item) => item.id === activeAssetId) ?? assets[0]

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_META_KEY, JSON.stringify(metadata))
    } catch {
      // Ignore storage quota errors
    }
  }, [metadata])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings))
    } catch {
      // Ignore storage quota errors
    }
  }, [settings])

  const ingestFiles = useCallback(async (files: FileList | File[]) => {
    const entries = Array.from(files)
      .map((file) => ({ file, mediaType: detectFileMediaType(file) }))
      .filter((entry): entry is { file: File; mediaType: 'image' | 'video' } => entry.mediaType !== null)

    if (entries.length === 0) return

    const created: IconAsset[] = []
    for (const { file, mediaType } of entries) {
      const url = URL.createObjectURL(file)
      const diagnostics =
        mediaType === 'video'
          ? await analyzeVideoSource(url, file.size, file.type)
          : await analyzeImageSource(url, file.size, file.type)

      created.push({
        id: `upload-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name || (mediaType === 'video' ? 'pasted-video.mp4' : 'pasted-icon.png'),
        src: url,
        mediaType,
        isDemo: false,
        diagnostics,
      })
    }

    if (created.length > 0) {
      setAssets((prev) => [...created, ...prev])
      setActiveAssetId(created[0].id)
    }
  }, [])

  // Global clipboard paste (Ctrl+V) support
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
        void ingestFiles(mediaFiles)
      }
    }

    window.addEventListener('paste', handlePaste)
    return () => window.removeEventListener('paste', handlePaste)
  }, [ingestFiles])

  // Global keyboard shortcuts (1-9 to switch icon variants quickly)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return
      if (event.metaKey || event.ctrlKey || event.altKey) return

      const num = Number(event.key)
      if (num >= 1 && num <= 9 && assets[num - 1]) {
        setActiveAssetId(assets[num - 1].id)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [assets])

  // Global window drag & drop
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
        void ingestFiles(e.dataTransfer.files)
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

  const handleRemoveAsset = (id: string) => {
    setAssets((prev) => {
      if (prev.length <= 1) return prev
      const target = prev.find((item) => item.id === id)
      if (target && !target.isDemo && target.src.startsWith('blob:')) {
        URL.revokeObjectURL(target.src)
      }
      const remaining = prev.filter((item) => item.id !== id)
      if (activeAssetId === id && remaining.length > 0) {
        setActiveAssetId(remaining[0].id)
      }
      return remaining
    })
  }

  const handleResetDemos = () => {
    const demos = buildDemoIconAssets()
    setAssets(demos)
    setActiveAssetId(demos[0].id)
    setYoutubeSlots(DEFAULT_YT_SLOTS)
  }

  const updateSettings = (patch: Partial<PreviewSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }))
  }

  const updateMetadata = (patch: Partial<ModMetadata>) => {
    setMetadata((prev) => ({ ...prev, ...patch }))
  }

  const updateYoutubeSlots = (patch: Partial<YouTubeSlotAssignments>) => {
    setYoutubeSlots((prev) => ({ ...prev, ...patch }))
  }

  const toggleSetting = (key: 'showSpecs' | 'showSafeZone' | 'showCheckerboard') => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  return (
    <div className="studio-shell">
      <TopBar
        platform={platform}
        settings={settings}
        onSelectPlatform={setPlatform}
        onToggleSetting={toggleSetting}
      />

      <div className="studio-body">
        <ControlSidebar
          assets={assets}
          activeAsset={activeAsset}
          metadata={metadata}
          settings={settings}
          onUploadFiles={ingestFiles}
          onSelectAsset={setActiveAssetId}
          onRemoveAsset={handleRemoveAsset}
          onResetDemos={handleResetDemos}
          onUpdateSettings={updateSettings}
          onUpdateMetadata={updateMetadata}
        />

        <main className="studio-stage">
          {/* Stage Toolbar: Per-Platform Page Tabs + Theme + Viewport Simulator */}
          <div className="stage-toolbar">
            {(platform === 'modrinth' || platform === 'curseforge') && (
              <div className="studio-mode-pills" role="tablist" aria-label="Тип страницы">
                <button
                  type="button"
                  className={`studio-pill-btn${pageView === 'list' ? ' active' : ''}`}
                  onClick={() => setPageView('list')}
                >
                  <LayoutList size={14} />
                  <span>Список модов</span>
                </button>
                <button
                  type="button"
                  className={`studio-pill-btn${pageView === 'grid' ? ' active' : ''}`}
                  onClick={() => setPageView('grid')}
                >
                  <LayoutGrid size={14} />
                  <span>Сетка (Grid)</span>
                </button>
                <button
                  type="button"
                  className={`studio-pill-btn${pageView === 'project' ? ' active' : ''}`}
                  onClick={() => setPageView('project')}
                >
                  <FileText size={14} />
                  <span>Страница мода</span>
                </button>
                <button
                  type="button"
                  className={`studio-pill-btn${pageView === 'presets' ? ' active' : ''}`}
                  onClick={() => setPageView('presets')}
                >
                  <Sparkles size={14} />
                  <span>Все пресеты</span>
                </button>
              </div>
            )}

            {platform === 'youtube' && (
              <div className="studio-mode-pills" role="tablist" aria-label="Раздел YouTube">
                <button
                  type="button"
                  className={`studio-pill-btn${youtubeView === 'feed' ? ' active' : ''}`}
                  onClick={() => setYoutubeView('feed')}
                >
                  <PlaySquare size={14} />
                  <span>Лента (Видео + Shorts)</span>
                </button>
                <button
                  type="button"
                  className={`studio-pill-btn${youtubeView === 'channel' ? ' active' : ''}`}
                  onClick={() => setYoutubeView('channel')}
                >
                  <Tv size={14} />
                  <span>Канал (Шапка + Ава)</span>
                </button>
                <button
                  type="button"
                  className={`studio-pill-btn${youtubeView === 'presets' ? ' active' : ''}`}
                  onClick={() => setYoutubeView('presets')}
                >
                  <Sparkles size={14} />
                  <span>Все пресеты</span>
                </button>
              </div>
            )}

            {platform === 'discord' && (
              <div className="studio-mode-pills" role="tablist" aria-label="Раздел Discord">
                <button
                  type="button"
                  className={`studio-pill-btn${discordView === 'workspace' ? ' active' : ''}`}
                  onClick={() => setDiscordView('workspace')}
                >
                  <MessageSquare size={14} />
                  <span>Чат + Участники + Панель</span>
                </button>
                <button
                  type="button"
                  className={`studio-pill-btn${discordView === 'profile' ? ' active' : ''}`}
                  onClick={() => setDiscordView('profile')}
                >
                  <UserCircle2 size={14} />
                  <span>Профиль (80 / 120px)</span>
                </button>
                <button
                  type="button"
                  className={`studio-pill-btn${discordView === 'presets' ? ' active' : ''}`}
                  onClick={() => setDiscordView('presets')}
                >
                  <Sparkles size={14} />
                  <span>Все пресеты</span>
                </button>
              </div>
            )}

            {platform === 'telegram' && (
              <div className="studio-mode-pills" role="tablist" aria-label="Раздел Telegram">
                <button
                  type="button"
                  className={`studio-pill-btn${telegramView === 'workspace' ? ' active' : ''}`}
                  onClick={() => setTelegramView('workspace')}
                >
                  <Send size={14} />
                  <span>Список чатов + Инфа</span>
                </button>
                <button
                  type="button"
                  className={`studio-pill-btn${telegramView === 'info' ? ' active' : ''}`}
                  onClick={() => setTelegramView('info')}
                >
                  <UserCircle2 size={14} />
                  <span>Инфа о канале / Mobile</span>
                </button>
                <button
                  type="button"
                  className={`studio-pill-btn${telegramView === 'presets' ? ' active' : ''}`}
                  onClick={() => setTelegramView('presets')}
                >
                  <Sparkles size={14} />
                  <span>Все пресеты</span>
                </button>
              </div>
            )}

            {platform === 'compare' && (
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--studio-text-muted)' }}>
                Одновременное сравнение пресетов по всем 5 площадкам
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              {/* Platform Theme Switchers */}
              {(platform === 'modrinth' || platform === 'compare') && (
                <div className="studio-mode-pills" title="Тема Modrinth">
                  <span style={{ padding: '0 6px', fontSize: 11, color: '#1bd96a', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Palette size={12} /> MR
                  </span>
                  {(['dark', 'light', 'oled', 'retro'] as ModrinthTheme[]).map((theme) => (
                    <button
                      key={theme}
                      type="button"
                      className={`studio-pill-btn${settings.modrinthTheme === theme ? ' active' : ''}`}
                      style={{ padding: '4px 8px', fontSize: 11.5 }}
                      onClick={() => updateSettings({ modrinthTheme: theme })}
                    >
                      {theme}
                    </button>
                  ))}
                </div>
              )}

              {(platform === 'curseforge' || platform === 'compare') && (
                <div className="studio-mode-pills" title="Тема CurseForge">
                  <span style={{ padding: '0 6px', fontSize: 11, color: '#f16436', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Palette size={12} /> CF
                  </span>
                  {(['dark', 'app-dark', 'light'] as CurseForgeTheme[]).map((theme) => (
                    <button
                      key={theme}
                      type="button"
                      className={`studio-pill-btn${settings.curseForgeTheme === theme ? ' active' : ''}`}
                      style={{ padding: '4px 8px', fontSize: 11.5 }}
                      onClick={() => updateSettings({ curseForgeTheme: theme })}
                    >
                      {theme === 'app-dark' ? 'app' : theme}
                    </button>
                  ))}
                </div>
              )}

              {platform === 'youtube' && (
                <div className="studio-mode-pills" title="Тема YouTube">
                  <span style={{ padding: '0 6px', fontSize: 11, color: '#ff4d6a', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Palette size={12} /> YT
                  </span>
                  {(['dark', 'light'] as YouTubeTheme[]).map((theme) => (
                    <button
                      key={theme}
                      type="button"
                      className={`studio-pill-btn${settings.youtubeTheme === theme ? ' active' : ''}`}
                      style={{ padding: '4px 8px', fontSize: 11.5 }}
                      onClick={() => updateSettings({ youtubeTheme: theme })}
                    >
                      {theme}
                    </button>
                  ))}
                </div>
              )}

              {platform === 'discord' && (
                <div className="studio-mode-pills" title="Тема Discord">
                  <span style={{ padding: '0 6px', fontSize: 11, color: '#8ea1ff', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Palette size={12} /> DC
                  </span>
                  {(['dark', 'onyx', 'light'] as DiscordTheme[]).map((theme) => (
                    <button
                      key={theme}
                      type="button"
                      className={`studio-pill-btn${settings.discordTheme === theme ? ' active' : ''}`}
                      style={{ padding: '4px 8px', fontSize: 11.5 }}
                      onClick={() => updateSettings({ discordTheme: theme })}
                    >
                      {theme}
                    </button>
                  ))}
                </div>
              )}

              {platform === 'telegram' && (
                <div className="studio-mode-pills" title="Тема Telegram">
                  <span style={{ padding: '0 6px', fontSize: 11, color: '#5cc3ff', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Palette size={12} /> TG
                  </span>
                  {(['dark', 'tinted', 'light'] as TelegramTheme[]).map((theme) => (
                    <button
                      key={theme}
                      type="button"
                      className={`studio-pill-btn${settings.telegramTheme === theme ? ' active' : ''}`}
                      style={{ padding: '4px 8px', fontSize: 11.5 }}
                      onClick={() => updateSettings({ telegramTheme: theme })}
                    >
                      {theme === 'dark' ? 'night' : theme === 'tinted' ? 'web dark' : 'light'}
                    </button>
                  ))}
                </div>
              )}

              {/* Viewport Width Switcher */}
              {platform !== 'compare' && (
                <div className="studio-mode-pills" title="Ширина экрана">
                  {(
                    [
                      { id: 'desktop', icon: Monitor, label: 'Desktop' },
                      { id: 'tablet', icon: Tablet, label: '<850px' },
                      { id: 'mobile', icon: Smartphone, label: 'Mobile' },
                    ] as { id: ViewportWidth; icon: typeof Monitor; label: string }[]
                  ).map((vp) => {
                    const Icon = vp.icon
                    return (
                      <button
                        key={vp.id}
                        type="button"
                        className={`studio-pill-btn${settings.viewport === vp.id ? ' active' : ''}`}
                        style={{ padding: '4px 8px', fontSize: 11.5 }}
                        onClick={() => updateSettings({ viewport: vp.id })}
                      >
                        <Icon size={13} />
                        <span>{vp.label}</span>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Preview Frame */}
          <div
            className={`stage-viewport-frame vp-${platform === 'compare' ? 'desktop' : settings.viewport}`}
          >
            {platform === 'modrinth' && (
              <ModrinthPreview
                view={pageView}
                activeAsset={activeAsset}
                assets={assets}
                metadata={metadata}
                settings={settings}
                onSelectAsset={setActiveAssetId}
              />
            )}

            {platform === 'curseforge' && (
              <CurseForgePreview
                view={pageView}
                activeAsset={activeAsset}
                assets={assets}
                metadata={metadata}
                settings={settings}
                onSelectAsset={setActiveAssetId}
              />
            )}

            {platform === 'youtube' && (
              <YouTubePreview
                view={youtubeView}
                activeAsset={activeAsset}
                assets={assets}
                metadata={metadata}
                settings={settings}
                slots={youtubeSlots}
                onUpdateSlots={updateYoutubeSlots}
              />
            )}

            {platform === 'discord' && (
              <DiscordPreview
                view={discordView}
                activeAsset={activeAsset}
                metadata={metadata}
                settings={settings}
                onChangeStatus={(status) => updateSettings({ discordStatus: status })}
              />
            )}

            {platform === 'telegram' && (
              <TelegramPreview
                view={telegramView}
                activeAsset={activeAsset}
                metadata={metadata}
                settings={settings}
              />
            )}

            {platform === 'compare' && (
              <ComparePreview
                activeAsset={activeAsset}
                assets={assets}
                metadata={metadata}
                settings={settings}
                onSelectAsset={setActiveAssetId}
              />
            )}
          </div>
        </main>
      </div>

      {isWindowDragging && (
        <div className="global-drop-overlay">
          <div className="global-drop-card">
            <Upload size={34} style={{ color: 'var(--studio-accent)' }} />
            <div style={{ fontSize: 18, fontWeight: 700 }}>Отпусти картинку или видео, чтобы протестировать</div>
            <div style={{ fontSize: 13, color: 'var(--studio-text-muted)' }}>
              PNG, WebP, GIF, MP4, WebM, MOV · можно перетащить сразу несколько вариантов
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App

import { useState } from 'react'
import { CheckCircle2, Flame, Play, Search } from 'lucide-react'
import { NEIGHBOR_YT_SHORTS, NEIGHBOR_YT_VIDEOS } from '../../data/socialDemos'
import type {
  IconAsset,
  ModMetadata,
  PreviewSettings,
  YouTubePageView,
  YouTubeSlotAssignments,
  YouTubeTheme,
} from '../../types/playground'
import { AssetMedia } from '../shell/AssetMedia'
import { PresetBadge } from '../shell/PresetBadge'

interface YouTubePreviewProps {
  view: YouTubePageView
  activeAsset: IconAsset
  assets: IconAsset[]
  metadata: ModMetadata
  settings: PreviewSettings
  slots: YouTubeSlotAssignments
  onUpdateSlots: (patch: Partial<YouTubeSlotAssignments>) => void
}

type BannerMode = 'desktop' | 'tv' | 'mobile'

export function YouTubePreview({
  view,
  activeAsset,
  assets,
  metadata,
  settings,
  slots,
  onUpdateSlots,
}: YouTubePreviewProps) {
  const [bannerMode, setBannerMode] = useState<BannerMode>('desktop')

  const resolveSlot = (slotId: string | null): IconAsset => {
    if (!slotId) return activeAsset
    return assets.find((item) => item.id === slotId) ?? activeAsset
  }

  const avatarAsset = resolveSlot(slots.avatarId)
  const bannerAsset = resolveSlot(slots.bannerId)
  const thumbAsset = resolveSlot(slots.thumbId)
  const shortAsset = resolveSlot(slots.shortId)

  const shouldPixelate = (asset: IconAsset) =>
    settings.rendering === 'pixelated'
      ? true
      : settings.rendering === 'smooth'
        ? false
        : asset.diagnostics.isAutoPixelatedOnModrinth

  const handleSlug = metadata.author.replace(/\s+/g, '').toLowerCase() || 'creator'
  const profileAvatarSize = settings.viewport === 'mobile' ? 80 : 160

  const renderAvatar = (asset: IconAsset, size: number, hideSpecPill = false) => {
    const label = size >= 64 ? `${size}px · 50%` : `${size}px`
    return (
      <PresetBadge
        label={label}
        fullSpecTitle={`YouTube Avatar · ${size}×${size}px · border-radius: 50% · object-fit: cover`}
        radiusCss="50%"
        showSpecs={settings.showSpecs}
        hideSpecPill={hideSpecPill || size < 44}
        showSafeZone={settings.showSafeZone}
      >
        <div
          className={`yt-avatar-circle${settings.showCheckerboard ? ' checkerboard-bg' : ''}`}
          style={{ width: size, height: size }}
        >
          <AssetMedia
            src={asset.src}
            alt={metadata.title}
            mediaType={asset.mediaType}
            className={`yt-media-cover${shouldPixelate(asset) ? ' pixelated' : ''}`}
            playing={settings.videoPlaying}
            playbackRate={settings.videoPlaybackRate}
          />
        </div>
      </PresetBadge>
    )
  }

  const feedVideos = [
    ...NEIGHBOR_YT_VIDEOS.slice(0, settings.userCardPosition),
    {
      id: 'user-yt-video',
      title: `${metadata.title} — полный обзор и геймплей`,
      channel: metadata.author,
      views: `${metadata.downloads} просмотров`,
      age: metadata.updatedLabel,
      duration: '12:48',
      thumbSrc: thumbAsset.src,
      avatarSrc: avatarAsset.src,
      verified: true,
      isUser: true,
    },
    ...NEIGHBOR_YT_VIDEOS.slice(settings.userCardPosition),
  ]

  const feedShorts = [
    ...NEIGHBOR_YT_SHORTS.slice(0, Math.min(settings.userCardPosition, 2)),
    {
      id: 'user-yt-short',
      title: `${metadata.title} за 30 секунд`,
      views: '340 тыс. просмотров',
      thumbSrc: shortAsset.src,
      isUser: true,
    },
    ...NEIGHBOR_YT_SHORTS.slice(Math.min(settings.userCardPosition, 2)),
  ]

  return (
    <div className="yt-scope" data-yt-theme={settings.youtubeTheme}>
      <div className="yt-page">
        {/* Minimalist YouTube Header */}
        <header className="yt-navbar">
          <div className="yt-logo">
            <span className="yt-logo-play">
              <Play size={12} fill="#ffffff" />
            </span>
            <span>YouTube</span>
          </div>

          <div className="yt-search-mock">
            <span>Введите запрос</span>
            <Search size={15} />
          </div>

          {renderAvatar(avatarAsset, 32, true)}
        </header>

        {/* Quick Per-Slot Asset Assignment Bar */}
        <div className="yt-slot-bar">
          <span style={{ fontWeight: 700, color: 'var(--yt-text-primary)', fontSize: 11.5 }}>
            Слоты YouTube:
          </span>

          {(
            [
              { key: 'avatarId', label: 'Аватар' },
              { key: 'bannerId', label: 'Шапка' },
              { key: 'thumbId', label: 'Превью 16:9' },
              { key: 'shortId', label: 'Shorts 9:16' },
            ] as const
          ).map((slot) => (
            <label key={slot.key} className="yt-slot-item">
              <span>{slot.label}:</span>
              <select
                className="yt-slot-select"
                value={slots[slot.key] ?? ''}
                onChange={(e) =>
                  onUpdateSlots({ [slot.key]: e.target.value || null })
                }
              >
                <option value="">Активный</option>
                {assets.map((asset, idx) => (
                  <option key={asset.id} value={asset.id}>
                    #{idx + 1} {asset.name}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>

        <div className="yt-content">
          {view === 'feed' && (
            <>
              <div className="yt-chips">
                <span className="yt-chip active">Все</span>
                <span className="yt-chip">Видеоигры</span>
                <span className="yt-chip">Minecraft</span>
                <span className="yt-chip">Разработка</span>
                <span className="yt-chip">Новое</span>
              </div>

              {/* Video Thumbnails Grid (16:9) */}
              <div className="yt-video-grid">
                {feedVideos.map((vid) => {
                  const isUser = 'isUser' in vid && vid.isUser
                  return (
                    <article key={vid.id} className="yt-video-card">
                      {isUser ? (
                        <PresetBadge
                          label="16:9 · r12"
                          fullSpecTitle="YouTube Video Thumbnail · 16:9 (1280×720) · border-radius: 12px · object-fit: cover"
                          radiusCss="12px"
                          showSpecs={settings.showSpecs}
                          showSafeZone={settings.showSafeZone}
                          fill
                        >
                          <div
                            className={`yt-thumb-wrap is-user${settings.showCheckerboard ? ' checkerboard-bg' : ''}`}
                          >
                            <AssetMedia
                              src={thumbAsset.src}
                              alt={vid.title}
                              mediaType={thumbAsset.mediaType}
                              className={`yt-media-cover${shouldPixelate(thumbAsset) ? ' pixelated' : ''}`}
                              playing={settings.videoPlaying}
                              playbackRate={settings.videoPlaybackRate}
                            />
                            <span className="yt-duration-badge">{vid.duration}</span>
                          </div>
                        </PresetBadge>
                      ) : (
                        <div className="yt-thumb-wrap">
                          <img src={vid.thumbSrc} alt={vid.title} className="yt-media-cover" draggable={false} />
                          <span className="yt-duration-badge">{vid.duration}</span>
                        </div>
                      )}

                      <div className="yt-video-meta">
                        {isUser ? (
                          renderAvatar(avatarAsset, 36, true)
                        ) : (
                          <div className="yt-avatar-circle" style={{ width: 36, height: 36 }}>
                            <img src={vid.avatarSrc} alt={vid.channel} className="yt-media-cover" draggable={false} />
                          </div>
                        )}
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <h3 className="yt-video-title">
                            {vid.title}
                            {isUser && <span className="yt-you-tag">ТВОЁ</span>}
                          </h3>
                          <div className="yt-video-sub">
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                              <span>{vid.channel}</span>
                              {vid.verified && <CheckCircle2 size={12} />}
                            </div>
                            <div>
                              {vid.views} • {vid.age}
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>

              {/* Shorts Shelf (9:16) */}
              <section style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 6 }}>
                <div className="yt-shorts-header">
                  <Flame size={20} color="#ff0033" />
                  <span>Shorts</span>
                  <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--yt-text-secondary)' }}>
                    (превью 9:16 · r:12px)
                  </span>
                </div>

                <div className="yt-shorts-grid">
                  {feedShorts.map((sh) => {
                    const isUser = 'isUser' in sh && sh.isUser
                    return (
                      <article key={sh.id} className="yt-short-card">
                        {isUser ? (
                          <PresetBadge
                            label="9:16 · r12"
                            fullSpecTitle="YouTube Shorts Thumbnail · 9:16 (1080×1920) · border-radius: 12px · object-fit: cover"
                            radiusCss="12px"
                            showSpecs={settings.showSpecs}
                            showSafeZone={settings.showSafeZone}
                            fill
                          >
                            <div
                              className={`yt-short-thumb is-user${settings.showCheckerboard ? ' checkerboard-bg' : ''}`}
                            >
                              <AssetMedia
                                src={shortAsset.src}
                                alt={sh.title}
                                mediaType={shortAsset.mediaType}
                                className={`yt-media-cover${shouldPixelate(shortAsset) ? ' pixelated' : ''}`}
                                playing={settings.videoPlaying}
                                playbackRate={settings.videoPlaybackRate}
                              />
                            </div>
                          </PresetBadge>
                        ) : (
                          <div className="yt-short-thumb">
                            <img src={sh.thumbSrc} alt={sh.title} className="yt-media-cover" draggable={false} />
                          </div>
                        )}
                        <h4 className="yt-short-title">
                          {sh.title}
                          {isUser && <span className="yt-you-tag">ТВОЁ</span>}
                        </h4>
                        <span style={{ fontSize: 12, color: 'var(--yt-text-secondary)' }}>{sh.views}</span>
                      </article>
                    )
                  })}
                </div>
              </section>
            </>
          )}

          {view === 'channel' && (
            <>
              {/* Channel Banner Mode Controls */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--yt-text-secondary)' }}>
                  Широкая шапка канала — кроп YouTube (рекомендуется 2560×1440, safe-зона 1546×423)
                </div>
                <div className="segmented">
                  {(
                    [
                      { id: 'desktop', label: 'Desktop 2560×423' },
                      { id: 'tv', label: 'TV Canvas 2560×1440' },
                      { id: 'mobile', label: 'Mobile 1546×423' },
                    ] as { id: BannerMode; label: string }[]
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      className={bannerMode === m.id ? 'active' : ''}
                      onClick={() => setBannerMode(m.id)}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Channel Wide Banner */}
              <PresetBadge
                label={
                  bannerMode === 'desktop'
                    ? '2560×423 · r16'
                    : bannerMode === 'tv'
                      ? '2560×1440 TV'
                      : '1546×423 Safe'
                }
                fullSpecTitle="YouTube Channel Banner · Desktop 2560×423 · Safe Area 1546×423 · TV 2560×1440 · border-radius: 16px"
                radiusCss="16px"
                showSpecs={settings.showSpecs}
                showSafeZone={false}
                fill
              >
                <div
                  className={`yt-banner-frame mode-${bannerMode}${settings.showCheckerboard ? ' checkerboard-bg' : ''}`}
                >
                  <AssetMedia
                    src={bannerAsset.src}
                    alt="Channel Banner"
                    mediaType={bannerAsset.mediaType}
                    className={`yt-media-cover${shouldPixelate(bannerAsset) ? ' pixelated' : ''}`}
                    playing={settings.videoPlaying}
                    playbackRate={settings.videoPlaybackRate}
                  />

                  {/* Official YouTube Safe-Zone guides when Safe Zone is ON or TV mode is active */}
                  {(settings.showSafeZone || bannerMode === 'tv') && (
                    <div className="yt-banner-safe-overlay" aria-hidden="true">
                      {bannerMode === 'tv' ? (
                        <div className="yt-safe-band-desktop">
                          <div className="yt-safe-box-tablet" />
                          <div className="yt-safe-box-all">
                            <span className="yt-safe-label">Safe Area: 1546×423 (Все устройства)</span>
                          </div>
                        </div>
                      ) : bannerMode === 'desktop' ? (
                        <>
                          <div className="yt-safe-box-tablet" />
                          <div className="yt-safe-box-all">
                            <span className="yt-safe-label">Safe Area 1546×423 (60.4%)</span>
                          </div>
                        </>
                      ) : null}
                    </div>
                  )}
                </div>
              </PresetBadge>

              {/* Channel Profile Header (160x160 circle avatar) */}
              <section className="yt-channel-header">
                {renderAvatar(avatarAsset, profileAvatarSize)}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0, flex: 1 }}>
                  <h1 className="yt-channel-h1">{metadata.title}</h1>
                  <div style={{ fontSize: 13.5, color: 'var(--yt-text-secondary)' }}>
                    <strong style={{ color: 'var(--yt-text-primary)' }}>@{handleSlug}</strong> •{' '}
                    {metadata.followers} подписчиков • 64 видео
                  </div>
                  <p style={{ margin: 0, fontSize: 13.5, color: 'var(--yt-text-secondary)', maxWidth: 620 }}>
                    {metadata.summary}
                  </p>
                  <div style={{ marginTop: 4 }}>
                    <button type="button" className="yt-sub-btn">
                      Подписаться
                    </button>
                  </div>
                </div>
              </section>

              <nav className="yt-channel-tabs" aria-label="Вкладки канала">
                <span className="yt-channel-tab active">Главная</span>
                <span className="yt-channel-tab">Видео</span>
                <span className="yt-channel-tab">Shorts</span>
                <span className="yt-channel-tab">Сообщество</span>
              </nav>

              {/* Avatar sizes in YouTube context (Feed 36px, Watch 40px, Comment 40px) */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                  gap: 14,
                }}
              >
                <div
                  style={{
                    background: 'var(--yt-surface)',
                    border: '1px solid var(--yt-border)',
                    borderRadius: 12,
                    padding: 14,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                  }}
                >
                  {renderAvatar(avatarAsset, 40, true)}
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700 }}>{metadata.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--yt-text-secondary)' }}>
                      Страница просмотра и комментарии (40×40px)
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    background: 'var(--yt-surface)',
                    border: '1px solid var(--yt-border)',
                    borderRadius: 12,
                    padding: 14,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                  }}
                >
                  {renderAvatar(avatarAsset, 36, true)}
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700 }}>{metadata.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--yt-text-secondary)' }}>
                      Ава канала в ленте рекомендаций (36×36px)
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {view === 'presets' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {/* Dark vs Light Contrast */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                  gap: 12,
                }}
              >
                {(['dark', 'light'] as YouTubeTheme[]).map((theme) => (
                  <div
                    key={theme}
                    className="yt-scope"
                    data-yt-theme={theme}
                    style={{
                      background: 'var(--yt-bg)',
                      border: '1px solid var(--yt-border)',
                      borderRadius: 12,
                      padding: 16,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 12,
                    }}
                  >
                    <span style={{ fontSize: 11.5, fontWeight: 700, textTransform: 'uppercase', color: 'var(--yt-text-secondary)' }}>
                      YouTube {theme}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 14, flexWrap: 'wrap' }}>
                      {[120, 64, 40, 36, 24].map((px) => (
                        <div key={px} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5 }}>
                          {renderAvatar(avatarAsset, px, true)}
                          <span style={{ fontFamily: 'var(--studio-mono)', fontSize: 10.5, color: 'var(--yt-text-secondary)' }}>
                            {px}px
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Format Cards */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                  gap: 14,
                }}
              >
                <div style={{ background: 'var(--yt-surface)', border: '1px solid var(--yt-border)', borderRadius: 12, padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ fontWeight: 700, fontSize: 13.5 }}>Превью видео (16:9 · r:12px)</div>
                  <div className="yt-thumb-wrap">
                    <AssetMedia
                      src={thumbAsset.src}
                      alt="16:9 preview"
                      mediaType={thumbAsset.mediaType}
                      className="yt-media-cover"
                      playing={settings.videoPlaying}
                      playbackRate={settings.videoPlaybackRate}
                    />
                    <span className="yt-duration-badge">12:48</span>
                  </div>
                </div>

                <div style={{ background: 'var(--yt-surface)', border: '1px solid var(--yt-border)', borderRadius: 12, padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ fontWeight: 700, fontSize: 13.5 }}>Превью Shorts (9:16 · r:12px)</div>
                  <div className="yt-short-thumb" style={{ maxWidth: 150, margin: '0 auto' }}>
                    <AssetMedia
                      src={shortAsset.src}
                      alt="9:16 short"
                      mediaType={shortAsset.mediaType}
                      className="yt-media-cover"
                      playing={settings.videoPlaying}
                      playbackRate={settings.videoPlaybackRate}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

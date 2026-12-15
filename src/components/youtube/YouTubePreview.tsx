import { useMemo, useState } from 'react'
import {
  Bell,
  CheckCircle2,
  Flame,
  Home,
  Menu,
  Pause,
  Play,
  Search,
  Send,
  Share2,
  ThumbsDown,
  ThumbsUp,
  Tv,
  Users,
  X,
} from 'lucide-react'
import { NEIGHBOR_DISCORD_USERS, NEIGHBOR_YT_SHORTS, NEIGHBOR_YT_VIDEOS } from '../../data/socialDemos'
import type { AppTheme, MediaAsset, ModMetadata } from '../../types/playground'
import { AssetMedia } from '../shell/AssetMedia'

interface YouTubePreviewProps {
  theme: AppTheme
  activeIcon: MediaAsset
  activeBanner: MediaAsset | null
  metadata: ModMetadata
}

type YtRoute = 'home' | 'watch' | 'channel' | 'subscriptions'
type ChannelTab = 'home' | 'videos' | 'shorts' | 'community' | 'about'

interface VideoItem {
  id: string
  title: string
  channel: string
  views: string
  age: string
  duration: string
  thumbSrc: string
  thumbMediaType: 'image' | 'video'
  avatarSrc: string
  avatarMediaType: 'image' | 'video'
  verified?: boolean
  isUser: boolean
  category: string
  description: string
  likes: number
}

interface ShortItem {
  id: string
  title: string
  views: string
  thumbSrc: string
  mediaType: 'image' | 'video'
  isUser: boolean
}

const CHIPS = ['Все', 'Видеоигры', 'Minecraft', 'Разработка', 'Новое']

export function YouTubePreview({
  theme,
  activeIcon,
  activeBanner,
  metadata,
}: YouTubePreviewProps) {
  const [route, setRoute] = useState<YtRoute>('home')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [activeChip, setActiveChip] = useState('Все')
  const [searchQuery, setSearchQuery] = useState('')
  const [watchVideoId, setWatchVideoId] = useState<string>('user-yt-video-1')
  const [channelTab, setChannelTab] = useState<ChannelTab>('home')
  const [subscribed, setSubscribed] = useState(false)
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({})
  const [playerPlaying, setPlayerPlaying] = useState(true)
  const [activeShort, setActiveShort] = useState<ShortItem | null>(null)
  const [communityLiked, setCommunityLiked] = useState(false)
  const [commentText, setCommentText] = useState('')
  const [comments, setComments] = useState([
    {
      id: 'c1',
      author: 'VoxelCraft Lab',
      avatarSrc: NEIGHBOR_YT_VIDEOS[0].avatarSrc,
      isUser: false,
      time: '2 часа назад',
      text: 'Очень чистое оформление канала и превью, сразу цепляет взгляд в ленте!',
    },
    {
      id: 'c2',
      author: 'Mila_Art',
      avatarSrc: NEIGHBOR_DISCORD_USERS[0].avatarSrc,
      isUser: false,
      time: '5 часов назад',
      text: 'Отличная работа над деталями, жду следующий выпуск!',
    },
  ])

  const shouldPixelateIcon = activeIcon.diagnostics.isAutoPixelatedOnModrinth
  const handleSlug = metadata.author.replace(/\s+/g, '').toLowerCase() || 'creator'
  const thumbAsset = activeBanner ?? activeIcon

  const allVideos: VideoItem[] = useMemo(() => {
    const userPrimary: VideoItem = {
      id: 'user-yt-video-1',
      title: `${metadata.title} — полный обзор и геймплей`,
      channel: metadata.title,
      views: `${metadata.downloads} просмотров`,
      age: metadata.updatedLabel,
      duration: '12:48',
      thumbSrc: thumbAsset.src,
      thumbMediaType: thumbAsset.mediaType,
      avatarSrc: activeIcon.src,
      avatarMediaType: activeIcon.mediaType,
      verified: true,
      isUser: true,
      category: 'Minecraft',
      description: metadata.summary,
      likes: 4820,
    }

    const userSecond: VideoItem = {
      id: 'user-yt-video-2',
      title: `Как создавался ${metadata.title}: закулисье разработки`,
      channel: metadata.title,
      views: '42 тыс. просмотров',
      age: '1 неделю назад',
      duration: '08:24',
      thumbSrc: thumbAsset.src,
      thumbMediaType: thumbAsset.mediaType,
      avatarSrc: activeIcon.src,
      avatarMediaType: activeIcon.mediaType,
      verified: true,
      isUser: true,
      category: 'Разработка',
      description: metadata.summary,
      likes: 1930,
    }

    const neighbors: VideoItem[] = NEIGHBOR_YT_VIDEOS.map((v, idx) => ({
      id: v.id,
      title: v.title,
      channel: v.channel,
      views: v.views,
      age: v.age,
      duration: v.duration,
      thumbSrc: v.thumbSrc,
      thumbMediaType: 'image',
      avatarSrc: v.avatarSrc,
      avatarMediaType: 'image',
      verified: v.verified,
      isUser: false,
      category: idx % 2 === 0 ? 'Minecraft' : 'Разработка',
      description: `${v.title} — подробный разбор от канала ${v.channel}.`,
      likes: 3100 + idx * 450,
    }))

    return [neighbors[0], userPrimary, neighbors[1], neighbors[2], userSecond, ...neighbors.slice(3)]
  }, [activeIcon, thumbAsset, metadata])

  const allShorts: ShortItem[] = useMemo(
    () => [
      {
        id: NEIGHBOR_YT_SHORTS[0].id,
        title: NEIGHBOR_YT_SHORTS[0].title,
        views: NEIGHBOR_YT_SHORTS[0].views,
        thumbSrc: NEIGHBOR_YT_SHORTS[0].thumbSrc,
        mediaType: 'image',
        isUser: false,
      },
      {
        id: 'user-yt-short',
        title: `${metadata.title} за 30 секунд`,
        views: '340 тыс. просмотров',
        thumbSrc: activeIcon.src,
        mediaType: activeIcon.mediaType,
        isUser: true,
      },
      ...NEIGHBOR_YT_SHORTS.slice(1).map((s) => ({
        id: s.id,
        title: s.title,
        views: s.views,
        thumbSrc: s.thumbSrc,
        mediaType: 'image' as const,
        isUser: false,
      })),
    ],
    [activeIcon, metadata.title],
  )

  const filteredVideos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return allVideos.filter((v) => {
      if (q && !`${v.title} ${v.channel}`.toLowerCase().includes(q)) return false
      if (activeChip !== 'Все' && activeChip !== 'Новое' && activeChip !== 'Видеоигры') {
        if (v.category !== activeChip && !v.isUser) return false
      }
      return true
    })
  }, [allVideos, searchQuery, activeChip])

  const watchVideo = allVideos.find((v) => v.id === watchVideoId) ?? allVideos[0]

  const openWatch = (id: string) => {
    setWatchVideoId(id)
    setPlayerPlaying(true)
    setRoute('watch')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const openChannel = (tab: ChannelTab = 'home') => {
    setChannelTab(tab)
    setRoute('channel')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const submitComment = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = commentText.trim()
    if (!trimmed) return
    setComments((prev) => [
      {
        id: `c-${Date.now()}`,
        author: metadata.author || 'Вы',
        avatarSrc: activeIcon.src,
        isUser: true,
        time: 'только что',
        text: trimmed,
      },
      ...prev,
    ])
    setCommentText('')
  }

  const renderUserThumbnail = (video: VideoItem, className = 'yt-thumb-wrap') => {
    const useComposite = video.isUser && !activeBanner
    return (
      <div className={className}>
        {useComposite ? (
          <div className="yt-thumb-composite">
            <AssetMedia
              src={activeIcon.src}
              alt=""
              mediaType={activeIcon.mediaType}
              className="yt-thumb-composite-bg"
            />
            <div className="yt-thumb-composite-fg">
              <AssetMedia
                src={activeIcon.src}
                alt={video.title}
                mediaType={activeIcon.mediaType}
                className={shouldPixelateIcon ? 'pixelated' : undefined}
              />
            </div>
          </div>
        ) : (
          <AssetMedia
            src={video.thumbSrc}
            alt={video.title}
            mediaType={video.thumbMediaType}
            className="yt-media-cover"
          />
        )}
        <span className="yt-duration-badge">{video.duration}</span>
      </div>
    )
  }

  return (
    <div className="yt-scope" data-yt-theme={theme}>
      <div className="yt-page yt-fullpage">
        {/* Authentic YouTube Top Navbar */}
        <header className="yt-navbar">
          <div className="yt-nav-left">
            <button
              type="button"
              className="yt-icon-circle-btn"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label="Меню"
            >
              <Menu size={19} />
            </button>
            <button
              type="button"
              className="yt-logo yt-logo-btn"
              onClick={() => setRoute('home')}
            >
              <span className="yt-logo-play">
                <Play size={12} fill="#ffffff" />
              </span>
              <span>YouTube</span>
            </button>
          </div>

          <div className="yt-search-wrap">
            <input
              type="text"
              className="yt-search-input"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                if (route !== 'home') setRoute('home')
              }}
              placeholder="Введите запрос"
            />
            {searchQuery && (
              <button
                type="button"
                className="yt-search-clear-btn"
                onClick={() => setSearchQuery('')}
                aria-label="Очистить"
              >
                <X size={15} />
              </button>
            )}
            <span className="yt-search-submit">
              <Search size={16} />
            </span>
          </div>

          <div className="yt-nav-right">
            <button
              type="button"
              className="yt-icon-circle-btn"
              onClick={() => openChannel('community')}
              title="Уведомления"
            >
              <Bell size={18} />
            </button>
            <button
              type="button"
              className="yt-avatar-btn"
              onClick={() => openChannel('home')}
              title="Открыть мой канал"
            >
              <div className="yt-avatar-circle" style={{ width: 32, height: 32 }}>
                <AssetMedia
                  src={activeIcon.src}
                  alt={metadata.title}
                  mediaType={activeIcon.mediaType}
                  className={`yt-media-cover${shouldPixelateIcon ? ' pixelated' : ''}`}
                />
              </div>
            </button>
          </div>
        </header>

        <div className="yt-shell-body">
          {/* Left Navigation Sidebar */}
          <aside className={`yt-sidebar${sidebarOpen ? ' is-open' : ' is-mini'}`}>
            <button
              type="button"
              className={`yt-side-item${route === 'home' ? ' active' : ''}`}
              onClick={() => setRoute('home')}
            >
              <Home size={19} />
              <span>Главная</span>
            </button>
            <button
              type="button"
              className="yt-side-item"
              onClick={() => setActiveShort(allShorts.find((s) => s.isUser) ?? allShorts[0])}
            >
              <Flame size={19} />
              <span>Shorts</span>
            </button>
            <button
              type="button"
              className={`yt-side-item${route === 'channel' ? ' active' : ''}`}
              onClick={() => openChannel('home')}
            >
              <Tv size={19} />
              <span>Мой канал</span>
            </button>
            <button
              type="button"
              className={`yt-side-item${route === 'subscriptions' ? ' active' : ''}`}
              onClick={() => setRoute('subscriptions')}
            >
              <Users size={19} />
              <span>Подписки</span>
            </button>

            {sidebarOpen && (
              <>
                <div className="yt-side-divider" />
                <div className="yt-side-heading">Подписки</div>
                <button
                  type="button"
                  className={`yt-side-sub-row${route === 'channel' ? ' active' : ''}`}
                  onClick={() => openChannel('home')}
                >
                  <div className="yt-avatar-circle" style={{ width: 24, height: 24 }}>
                    <AssetMedia
                      src={activeIcon.src}
                      alt={metadata.title}
                      mediaType={activeIcon.mediaType}
                      className={`yt-media-cover${shouldPixelateIcon ? ' pixelated' : ''}`}
                    />
                  </div>
                  <span>{metadata.title}</span>
                </button>
                {NEIGHBOR_YT_VIDEOS.slice(0, 3).map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    className="yt-side-sub-row"
                    onClick={() => openWatch(v.id)}
                  >
                    <div className="yt-avatar-circle" style={{ width: 24, height: 24 }}>
                      <img src={v.avatarSrc} alt={v.channel} className="yt-media-cover" />
                    </div>
                    <span>{v.channel}</span>
                  </button>
                ))}
              </>
            )}
          </aside>

          {/* Main Content */}
          <div className="yt-content yt-main-stage">
            {route === 'home' && (
              <>
                <div className="yt-chips">
                  {CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      className={`yt-chip${activeChip === chip ? ' active' : ''}`}
                      onClick={() => setActiveChip(chip)}
                    >
                      {chip}
                    </button>
                  ))}
                </div>

                {/* Video Grid */}
                <div className="yt-video-grid">
                  {filteredVideos.map((vid) => (
                    <article key={vid.id} className="yt-video-card yt-clickable-card">
                      <div
                        className="yt-card-thumb-click"
                        role="button"
                        tabIndex={0}
                        onClick={() => openWatch(vid.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') openWatch(vid.id)
                        }}
                      >
                        {renderUserThumbnail(vid)}
                      </div>

                      <div className="yt-video-meta">
                        <button
                          type="button"
                          className="yt-avatar-btn"
                          onClick={() => (vid.isUser ? openChannel('home') : openWatch(vid.id))}
                        >
                          <div className="yt-avatar-circle" style={{ width: 36, height: 36 }}>
                            <AssetMedia
                              src={vid.avatarSrc}
                              alt={vid.channel}
                              mediaType={vid.avatarMediaType}
                              className={`yt-media-cover${vid.isUser && shouldPixelateIcon ? ' pixelated' : ''}`}
                            />
                          </div>
                        </button>
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <h3 className="yt-video-title" onClick={() => openWatch(vid.id)}>
                            {vid.title}
                          </h3>
                          <div className="yt-video-sub">
                            <button
                              type="button"
                              className="yt-channel-inline-btn"
                              onClick={() => (vid.isUser ? openChannel('home') : openWatch(vid.id))}
                            >
                              <span>{vid.channel}</span>
                              {vid.verified && <CheckCircle2 size={12} />}
                            </button>
                            <div>
                              {vid.views} • {vid.age}
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>

                {/* Shorts Shelf */}
                <section style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 8 }}>
                  <div className="yt-shorts-header">
                    <Flame size={20} color="#ff0033" />
                    <span>Shorts</span>
                  </div>

                  <div className="yt-shorts-grid">
                    {allShorts.map((sh) => (
                      <article
                        key={sh.id}
                        className="yt-short-card yt-clickable-card"
                        onClick={() => setActiveShort(sh)}
                      >
                        <div className="yt-short-thumb">
                          <AssetMedia
                            src={sh.thumbSrc}
                            alt={sh.title}
                            mediaType={sh.mediaType}
                            className={`yt-media-cover${sh.isUser && shouldPixelateIcon ? ' pixelated' : ''}`}
                          />
                        </div>
                        <h4 className="yt-short-title">{sh.title}</h4>
                        <span style={{ fontSize: 12, color: 'var(--yt-text-secondary)' }}>{sh.views}</span>
                      </article>
                    ))}
                  </div>
                </section>
              </>
            )}

            {route === 'subscriptions' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>Новое в подписках</h2>
                <div className="yt-video-grid">
                  {allVideos.map((vid) => (
                    <article key={vid.id} className="yt-video-card yt-clickable-card">
                      <div onClick={() => openWatch(vid.id)}>{renderUserThumbnail(vid)}</div>
                      <div className="yt-video-meta">
                        <button
                          type="button"
                          className="yt-avatar-btn"
                          onClick={() => (vid.isUser ? openChannel('home') : openWatch(vid.id))}
                        >
                          <div className="yt-avatar-circle" style={{ width: 36, height: 36 }}>
                            <AssetMedia
                              src={vid.avatarSrc}
                              alt={vid.channel}
                              mediaType={vid.avatarMediaType}
                              className={`yt-media-cover${vid.isUser && shouldPixelateIcon ? ' pixelated' : ''}`}
                            />
                          </div>
                        </button>
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <h3 className="yt-video-title" onClick={() => openWatch(vid.id)}>
                            {vid.title}
                          </h3>
                          <div className="yt-video-sub">
                            <div>{vid.channel}</div>
                            <div>
                              {vid.views} • {vid.age}
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}

            {route === 'watch' && (
              <div className="yt-watch-layout">
                {/* Primary Watch Column */}
                <div className="yt-watch-primary">
                  <div className="yt-player-frame" onClick={() => setPlayerPlaying((p) => !p)}>
                    {watchVideo.isUser && !activeBanner ? (
                      <div className="yt-thumb-composite">
                        <AssetMedia
                          src={activeIcon.src}
                          alt=""
                          mediaType={activeIcon.mediaType}
                          className="yt-thumb-composite-bg"
                          playing={playerPlaying}
                        />
                        <div className="yt-thumb-composite-fg">
                          <AssetMedia
                            src={activeIcon.src}
                            alt={watchVideo.title}
                            mediaType={activeIcon.mediaType}
                            className={shouldPixelateIcon ? 'pixelated' : undefined}
                            playing={playerPlaying}
                          />
                        </div>
                      </div>
                    ) : (
                      <AssetMedia
                        src={watchVideo.thumbSrc}
                        alt={watchVideo.title}
                        mediaType={watchVideo.thumbMediaType}
                        className="yt-media-cover"
                        playing={playerPlaying}
                      />
                    )}
                    <div className="yt-player-controls">
                      <div className="yt-player-progress">
                        <div className="yt-player-progress-fill" />
                      </div>
                      <div className="yt-player-bar">
                        <button type="button" className="yt-player-btn" aria-label="Play/Pause">
                          {playerPlaying ? <Pause size={16} /> : <Play size={16} />}
                        </button>
                        <span style={{ fontSize: 12 }}>03:42 / {watchVideo.duration}</span>
                      </div>
                    </div>
                  </div>

                  <h1 className="yt-watch-title">{watchVideo.title}</h1>

                  <div className="yt-watch-channel-bar">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <button
                        type="button"
                        className="yt-avatar-btn"
                        onClick={() => openChannel('home')}
                      >
                        <div className="yt-avatar-circle" style={{ width: 40, height: 40 }}>
                          <AssetMedia
                            src={watchVideo.avatarSrc}
                            alt={watchVideo.channel}
                            mediaType={watchVideo.avatarMediaType}
                            className={`yt-media-cover${watchVideo.isUser && shouldPixelateIcon ? ' pixelated' : ''}`}
                          />
                        </div>
                      </button>
                      <div>
                        <button
                          type="button"
                          className="yt-watch-channel-name"
                          onClick={() => openChannel('home')}
                        >
                          {watchVideo.channel} {watchVideo.verified && <CheckCircle2 size={13} />}
                        </button>
                        <div style={{ fontSize: 12, color: 'var(--yt-text-secondary)' }}>
                          {metadata.followers} подписчиков
                        </div>
                      </div>

                      <button
                        type="button"
                        className={`yt-sub-btn${subscribed ? ' is-subscribed' : ''}`}
                        onClick={() => setSubscribed((s) => !s)}
                      >
                        {subscribed ? 'Вы подписаны' : 'Подписаться'}
                      </button>
                    </div>

                    <div className="yt-watch-actions">
                      <div className="yt-like-pill">
                        <button
                          type="button"
                          className={likedIds[watchVideo.id] ? 'active' : ''}
                          onClick={() =>
                            setLikedIds((prev) => ({ ...prev, [watchVideo.id]: !prev[watchVideo.id] }))
                          }
                        >
                          <ThumbsUp size={15} />
                          <span>{watchVideo.likes + (likedIds[watchVideo.id] ? 1 : 0)}</span>
                        </button>
                        <span className="yt-like-sep" />
                        <button type="button" aria-label="Дизлайк">
                          <ThumbsDown size={15} />
                        </button>
                      </div>
                      <button type="button" className="yt-action-pill">
                        <Share2 size={15} /> Поделиться
                      </button>
                    </div>
                  </div>

                  <div className="yt-desc-box">
                    <div style={{ fontWeight: 700, fontSize: 13.5, marginBottom: 6 }}>
                      {watchVideo.views} · {watchVideo.age}
                    </div>
                    <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.5 }}>{watchVideo.description}</p>
                  </div>

                  {/* Comments */}
                  <section className="yt-comments-section">
                    <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
                      {comments.length} комментария
                    </h3>

                    <form className="yt-comment-composer" onSubmit={submitComment}>
                      <div className="yt-avatar-circle" style={{ width: 40, height: 40 }}>
                        <AssetMedia
                          src={activeIcon.src}
                          alt={metadata.author}
                          mediaType={activeIcon.mediaType}
                          className={`yt-media-cover${shouldPixelateIcon ? ' pixelated' : ''}`}
                        />
                      </div>
                      <input
                        type="text"
                        className="yt-comment-input"
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        placeholder="Введите комментарий..."
                      />
                      {commentText.trim() && (
                        <button type="submit" className="yt-sub-btn" style={{ padding: '7px 14px' }}>
                          <Send size={13} />
                        </button>
                      )}
                    </form>

                    <div className="yt-comment-list">
                      {comments.map((c) => (
                        <div key={c.id} className="yt-comment-item">
                          <div className="yt-avatar-circle" style={{ width: 40, height: 40 }}>
                            {c.isUser ? (
                              <AssetMedia
                                src={activeIcon.src}
                                alt={c.author}
                                mediaType={activeIcon.mediaType}
                                className={`yt-media-cover${shouldPixelateIcon ? ' pixelated' : ''}`}
                              />
                            ) : (
                              <img src={c.avatarSrc} alt={c.author} className="yt-media-cover" draggable={false} />
                            )}
                          </div>
                          <div>
                            <div style={{ fontSize: 13, fontWeight: 700 }}>
                              @{c.author.toLowerCase().replace(/\s+/g, '')}{' '}
                              <span style={{ fontWeight: 400, color: 'var(--yt-text-secondary)', fontSize: 12 }}>
                                {c.time}
                              </span>
                            </div>
                            <div style={{ fontSize: 13.5, marginTop: 4, lineHeight: 1.4 }}>{c.text}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>

                {/* Right Recommended Sidebar */}
                <aside className="yt-watch-sidebar">
                  {allVideos
                    .filter((v) => v.id !== watchVideo.id)
                    .map((rec) => (
                      <article
                        key={rec.id}
                        className="yt-rec-row"
                        onClick={() => openWatch(rec.id)}
                      >
                        <div className="yt-rec-thumb">{renderUserThumbnail(rec, 'yt-thumb-wrap is-sm')}</div>
                        <div className="yt-rec-info">
                          <div className="yt-rec-title">{rec.title}</div>
                          <div className="yt-rec-sub">{rec.channel}</div>
                          <div className="yt-rec-sub">
                            {rec.views} • {rec.age}
                          </div>
                        </div>
                      </article>
                    ))}
                </aside>
              </div>
            )}

            {route === 'channel' && (
              <div className="yt-channel-container">
                {/* Channel Banner */}
                <div className="yt-banner-frame mode-desktop">
                  {activeBanner ? (
                    <AssetMedia
                      src={activeBanner.src}
                      alt="Шапка канала"
                      mediaType={activeBanner.mediaType}
                      className="yt-media-cover"
                    />
                  ) : (
                    <div
                      className="yt-banner-fallback"
                      style={{
                        background: `linear-gradient(120deg, ${activeIcon.diagnostics.dominantColor}55 0%, var(--yt-surface) 55%, ${activeIcon.diagnostics.dominantColor}33 100%)`,
                      }}
                    >
                      <span>{metadata.title}</span>
                    </div>
                  )}
                </div>

                {/* Channel Header (160px circle avatar) */}
                <section className="yt-channel-header">
                  <div className="yt-avatar-circle" style={{ width: 160, height: 160 }}>
                    <AssetMedia
                      src={activeIcon.src}
                      alt={metadata.title}
                      mediaType={activeIcon.mediaType}
                      className={`yt-media-cover${shouldPixelateIcon ? ' pixelated' : ''}`}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0, flex: 1 }}>
                    <h1 className="yt-channel-h1">{metadata.title}</h1>
                    <div style={{ fontSize: 14, color: 'var(--yt-text-secondary)' }}>
                      <strong style={{ color: 'var(--yt-text-primary)' }}>@{handleSlug}</strong> •{' '}
                      {metadata.followers} подписчиков • 64 видео
                    </div>
                    <p style={{ margin: 0, fontSize: 14, color: 'var(--yt-text-secondary)', maxWidth: 660 }}>
                      {metadata.summary}
                    </p>
                    <div style={{ marginTop: 4 }}>
                      <button
                        type="button"
                        className={`yt-sub-btn${subscribed ? ' is-subscribed' : ''}`}
                        onClick={() => setSubscribed((s) => !s)}
                      >
                        {subscribed ? 'Вы подписаны' : 'Подписаться'}
                      </button>
                    </div>
                  </div>
                </section>

                {/* Channel Tabs */}
                <nav className="yt-channel-tabs" aria-label="Вкладки канала">
                  {(
                    [
                      { id: 'home', label: 'Главная' },
                      { id: 'videos', label: 'Видео' },
                      { id: 'shorts', label: 'Shorts' },
                      { id: 'community', label: 'Сообщество' },
                      { id: 'about', label: 'О канале' },
                    ] as { id: ChannelTab; label: string }[]
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      className={`yt-channel-tab${channelTab === tab.id ? ' active' : ''}`}
                      onClick={() => setChannelTab(tab.id)}
                    >
                      {tab.label}
                    </button>
                  ))}
                </nav>

                {channelTab === 'home' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                    {/* Featured Video */}
                    <div className="yt-featured-row" onClick={() => openWatch('user-yt-video-1')}>
                      <div className="yt-featured-thumb">
                        {renderUserThumbnail(allVideos.find((v) => v.id === 'user-yt-video-1')!)}
                      </div>
                      <div className="yt-featured-info">
                        <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
                          {metadata.title} — полный обзор и геймплей
                        </h3>
                        <div style={{ fontSize: 12.5, color: 'var(--yt-text-secondary)' }}>
                          {metadata.downloads} просмотров • {metadata.updatedLabel}
                        </div>
                        <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.5, color: 'var(--yt-text-secondary)' }}>
                          {metadata.summary}
                        </p>
                      </div>
                    </div>

                    <div>
                      <h3 style={{ margin: '0 0 14px', fontSize: 17, fontWeight: 700 }}>Видео</h3>
                      <div className="yt-video-grid">
                        {allVideos
                          .filter((v) => v.isUser)
                          .map((vid) => (
                            <article
                              key={vid.id}
                              className="yt-video-card yt-clickable-card"
                              onClick={() => openWatch(vid.id)}
                            >
                              {renderUserThumbnail(vid)}
                              <h4 className="yt-video-title">{vid.title}</h4>
                              <div className="yt-video-sub">
                                {vid.views} • {vid.age}
                              </div>
                            </article>
                          ))}
                      </div>
                    </div>
                  </div>
                )}

                {channelTab === 'videos' && (
                  <div className="yt-video-grid">
                    {allVideos
                      .filter((v) => v.isUser)
                      .map((vid) => (
                        <article
                          key={vid.id}
                          className="yt-video-card yt-clickable-card"
                          onClick={() => openWatch(vid.id)}
                        >
                          {renderUserThumbnail(vid)}
                          <h4 className="yt-video-title">{vid.title}</h4>
                          <div className="yt-video-sub">
                            {vid.views} • {vid.age}
                          </div>
                        </article>
                      ))}
                  </div>
                )}

                {channelTab === 'shorts' && (
                  <div className="yt-shorts-grid">
                    {allShorts
                      .filter((s) => s.isUser)
                      .map((sh) => (
                        <article
                          key={sh.id}
                          className="yt-short-card yt-clickable-card"
                          onClick={() => setActiveShort(sh)}
                        >
                          <div className="yt-short-thumb">
                            <AssetMedia
                              src={sh.thumbSrc}
                              alt={sh.title}
                              mediaType={sh.mediaType}
                              className={`yt-media-cover${shouldPixelateIcon ? ' pixelated' : ''}`}
                            />
                          </div>
                          <h4 className="yt-short-title">{sh.title}</h4>
                          <span style={{ fontSize: 12, color: 'var(--yt-text-secondary)' }}>{sh.views}</span>
                        </article>
                      ))}
                  </div>
                )}

                {channelTab === 'community' && (
                  <article className="yt-community-post">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div className="yt-avatar-circle" style={{ width: 40, height: 40 }}>
                        <AssetMedia
                          src={activeIcon.src}
                          alt={metadata.title}
                          mediaType={activeIcon.mediaType}
                          className={`yt-media-cover${shouldPixelateIcon ? ' pixelated' : ''}`}
                        />
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 14 }}>{metadata.title}</div>
                        <div style={{ fontSize: 12, color: 'var(--yt-text-secondary)' }}>1 день назад</div>
                      </div>
                    </div>
                    <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5 }}>{metadata.summary}</p>
                    <div className="yt-community-media">
                      <AssetMedia
                        src={(activeBanner ?? activeIcon).src}
                        alt={metadata.title}
                        mediaType={(activeBanner ?? activeIcon).mediaType}
                        className="yt-media-cover"
                      />
                    </div>
                    <div>
                      <button
                        type="button"
                        className={`yt-action-pill${communityLiked ? ' active' : ''}`}
                        onClick={() => setCommunityLiked((v) => !v)}
                      >
                        <ThumbsUp size={14} /> {communityLiked ? 843 : 842}
                      </button>
                    </div>
                  </article>
                )}

                {channelTab === 'about' && (
                  <div className="yt-desc-box" style={{ maxWidth: 680 }}>
                    <h3 style={{ margin: '0 0 8px', fontSize: 16 }}>Описание</h3>
                    <p style={{ margin: '0 0 14px', fontSize: 14, lineHeight: 1.55 }}>{metadata.summary}</p>
                    <div style={{ fontSize: 13, color: 'var(--yt-text-secondary)', display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <div>Ник: @{handleSlug}</div>
                      <div>Подписчики: {metadata.followers}</div>
                      <div>Просмотры: {metadata.downloads}</div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Shorts Lightbox Modal */}
        {activeShort && (
          <div className="platform-lightbox" onClick={() => setActiveShort(null)}>
            <div className="yt-short-modal" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                className="platform-lightbox-close"
                onClick={() => setActiveShort(null)}
                aria-label="Закрыть"
              >
                <X size={20} />
              </button>
              <AssetMedia
                src={activeShort.thumbSrc}
                alt={activeShort.title}
                mediaType={activeShort.mediaType}
                className="yt-media-cover"
              />
              <div className="yt-short-modal-scrim">
                <div style={{ fontWeight: 700, fontSize: 15 }}>{activeShort.title}</div>
                <div style={{ fontSize: 12.5, opacity: 0.82 }}>{activeShort.views}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

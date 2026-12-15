import { useMemo, useState } from 'react'
import {
  AtSign,
  Bell,
  Eye,
  Image as ImageIcon,
  Info,
  Link2,
  Megaphone,
  PanelRight,
  Search,
  Send,
  Users,
  X,
} from 'lucide-react'
import { NEIGHBOR_TG_CHATS } from '../../data/socialDemos'
import type { AppTheme, MediaAsset, ModMetadata } from '../../types/playground'
import { AssetMedia } from '../shell/AssetMedia'

interface TelegramPreviewProps {
  theme: AppTheme
  activeIcon: MediaAsset
  activeBanner: MediaAsset | null
  metadata: ModMetadata
}

interface TgChatItem {
  id: string
  title: string
  isChannel: boolean
  isUser: boolean
  lastMessage: string
  time: string
  unread?: number
  muted?: boolean
  avatarSrc: string
  subtitle: string
  handle: string
  description: string
}

interface TgMessage {
  id: string
  out: boolean
  senderName?: string
  text: string
  time: string
  views?: string
  showBanner?: boolean
}

type FolderFilter = 'all' | 'channels' | 'chats'

export function TelegramPreview({
  theme,
  activeIcon,
  activeBanner,
  metadata,
}: TelegramPreviewProps) {
  const [selectedChatId, setSelectedChatId] = useState('user-tg-channel')
  const [folder, setFolder] = useState<FolderFilter>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [infoOpen, setInfoOpen] = useState(true)
  const [notificationsOn, setNotificationsOn] = useState(true)
  const [readIds, setReadIds] = useState<Record<string, boolean>>({ 'user-tg-channel': true })
  const [reactions, setReactions] = useState<{ emoji: string; count: number; active: boolean }[]>([
    { emoji: '🔥', count: 148, active: false },
    { emoji: '❤️', count: 86, active: false },
    { emoji: '👍', count: 52, active: false },
  ])
  const [draft, setDraft] = useState('')
  const [extraMessages, setExtraMessages] = useState<Record<string, TgMessage[]>>({})
  const [profileLightbox, setProfileLightbox] = useState(false)

  const shouldPixelate = activeIcon.diagnostics.isAutoPixelatedOnModrinth
  const handle = metadata.author.replace(/\s+/g, '_').toLowerCase() || 'aether_news'

  const chats: TgChatItem[] = useMemo(() => {
    const userChannel: TgChatItem = {
      id: 'user-tg-channel',
      title: metadata.title,
      isChannel: true,
      isUser: true,
      lastMessage: metadata.summary,
      time: '16:12',
      unread: 1,
      avatarSrc: activeIcon.src,
      subtitle: '12 480 подписчиков',
      handle,
      description: metadata.summary,
    }

    const userGroup: TgChatItem = {
      id: 'user-tg-group',
      title: `${metadata.title} — Чат`,
      isChannel: false,
      isUser: true,
      lastMessage: `${metadata.author}: Загрузил свежее обновление!`,
      time: '15:54',
      avatarSrc: activeIcon.src,
      subtitle: '348 участников, 42 в сети',
      handle: `${handle}_chat`,
      description: `Официальный чат сообщества ${metadata.title}.`,
    }

    const neighbors: TgChatItem[] = NEIGHBOR_TG_CHATS.map((c) => ({
      id: c.id,
      title: c.title,
      isChannel: c.isChannel,
      isUser: false,
      lastMessage: c.lastMessage,
      time: c.time,
      unread: c.unread,
      muted: c.muted,
      avatarSrc: c.avatarSrc,
      subtitle: c.isChannel ? '8 920 подписчиков' : '64 участника, 11 в сети',
      handle: c.title.toLowerCase().replace(/[^a-z0-9]+/g, '_') || 'channel',
      description: c.lastMessage,
    }))

    return [neighbors[0], userChannel, userGroup, ...neighbors.slice(1)]
  }, [activeIcon.src, handle, metadata])

  const filteredChats = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return chats.filter((c) => {
      if (folder === 'channels' && !c.isChannel) return false
      if (folder === 'chats' && c.isChannel) return false
      if (q && !`${c.title} ${c.lastMessage}`.toLowerCase().includes(q)) return false
      return true
    })
  }, [chats, folder, searchQuery])

  const activeChat = chats.find((c) => c.id === selectedChatId) ?? chats[0]

  const baseMessages: TgMessage[] = useMemo(() => {
    if (activeChat.id === 'user-tg-channel') {
      return [
        {
          id: 'ch-1',
          out: false,
          senderName: activeChat.title,
          text: metadata.summary,
          time: '16:12',
          views: '4.2K',
          showBanner: Boolean(activeBanner),
        },
      ]
    }
    if (activeChat.id === 'user-tg-group') {
      return [
        {
          id: 'gr-1',
          out: false,
          senderName: metadata.author,
          text: `Всем привет! Обновил иконку и баннер для ${metadata.title}.`,
          time: '15:52',
          showBanner: Boolean(activeBanner),
        },
        {
          id: 'gr-2',
          out: true,
          text: 'Отлично смотрится в списке чатов и в шапке!',
          time: '15:54',
        },
      ]
    }
    return [
      {
        id: `n-${activeChat.id}`,
        out: false,
        senderName: activeChat.title,
        text: activeChat.lastMessage,
        time: activeChat.time,
        views: activeChat.isChannel ? '1.8K' : undefined,
      },
    ]
  }, [activeChat, activeBanner, metadata])

  const messages = [...baseMessages, ...(extraMessages[activeChat.id] ?? [])]

  const renderAvatar = (src: string, size: number, isUser: boolean) => (
    <div className="tg-avatar-circle" style={{ width: size, height: size }}>
      {isUser ? (
        <AssetMedia
          src={src}
          alt={metadata.title}
          mediaType={activeIcon.mediaType}
          className={`tg-avatar-media${shouldPixelate ? ' pixelated' : ''}`}
        />
      ) : (
        <img src={src} alt="avatar" className="tg-avatar-media" draggable={false} />
      )}
    </div>
  )

  const handleSelectChat = (id: string) => {
    setSelectedChatId(id)
    setReadIds((prev) => ({ ...prev, [id]: true }))
  }

  const toggleReaction = (emoji: string) => {
    setReactions((prev) =>
      prev.map((r) =>
        r.emoji === emoji
          ? { ...r, active: !r.active, count: r.active ? r.count - 1 : r.count + 1 }
          : r,
      ),
    )
  }

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault()
    const text = draft.trim()
    if (!text) return
    const now = new Date()
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
    const newMsg: TgMessage = {
      id: `msg-${Date.now()}`,
      out: !activeChat.isChannel,
      senderName: activeChat.isChannel ? activeChat.title : undefined,
      text,
      time,
      views: activeChat.isChannel ? '1' : undefined,
    }
    setExtraMessages((prev) => ({
      ...prev,
      [activeChat.id]: [...(prev[activeChat.id] ?? []), newMsg],
    }))
    setDraft('')
  }

  return (
    <div className="tg-scope" data-tg-theme={theme}>
      <div className="tg-app tg-fullpage">
        <div className={`tg-workspace${infoOpen ? '' : ' no-info'}`}>
          {/* 1. Left Column: Chat / Channel List */}
          <aside className="tg-list-col" aria-label="Список чатов">
            <div className="tg-search-bar">
              <div className="tg-search-input">
                <Search size={14} style={{ flexShrink: 0 }} />
                <input
                  type="text"
                  className="tg-search-field"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Поиск"
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="tg-icon-reset"
                    onClick={() => setSearchQuery('')}
                    aria-label="Очистить"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
            </div>

            <div className="tg-folders">
              {(
                [
                  { id: 'all', label: 'Все' },
                  { id: 'channels', label: 'Каналы' },
                  { id: 'chats', label: 'Чаты' },
                ] as { id: FolderFilter; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className={`tg-folder-tab tg-reset-btn${folder === tab.id ? ' active' : ''}`}
                  onClick={() => setFolder(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="tg-chat-list">
              {filteredChats.map((row) => {
                const isActive = row.id === activeChat.id
                const showUnread = row.unread && !readIds[row.id]
                return (
                  <button
                    key={row.id}
                    type="button"
                    className={`tg-chat-row tg-reset-btn${isActive ? ' active' : ''}`}
                    onClick={() => handleSelectChat(row.id)}
                  >
                    {renderAvatar(row.avatarSrc, 54, row.isUser)}
                    <div className="tg-chat-meta">
                      <div className="tg-chat-top">
                        <span className="tg-chat-title">
                          {row.isChannel && <Megaphone size={13} style={{ flexShrink: 0 }} />}
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{row.title}</span>
                        </span>
                        <span className="tg-chat-time">{row.time}</span>
                      </div>
                      <div className="tg-chat-bottom">
                        <span className="tg-chat-sub">{row.lastMessage}</span>
                        {showUnread && (
                          <span className={`tg-unread-pill${row.muted ? ' muted' : ''}`}>
                            {row.unread}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </aside>

          {/* 2. Center Column: Chat / Channel Messages */}
          <section className="tg-chat-col">
            <header className="tg-chat-header">
              <button
                type="button"
                className="tg-header-info-trigger tg-reset-btn"
                onClick={() => setInfoOpen((v) => !v)}
              >
                {renderAvatar(activeChat.avatarSrc, 42, activeChat.isUser)}
                <div style={{ minWidth: 0, textAlign: 'left' }}>
                  <div style={{ fontSize: 14.5, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--tg-text-primary)' }}>
                    {activeChat.title}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--tg-text-muted)' }}>{activeChat.subtitle}</div>
                </div>
              </button>

              <button
                type="button"
                className={`tg-header-btn${infoOpen ? ' active' : ''}`}
                onClick={() => setInfoOpen((v) => !v)}
                title="Информация"
              >
                <PanelRight size={18} />
              </button>
            </header>

            <div className="tg-messages">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={msg.out ? 'tg-bubble-out-wrap' : 'tg-group-msg-row'}
                >
                  {!msg.out && renderAvatar(activeChat.avatarSrc, 34, activeChat.isUser)}
                  <div className={`tg-bubble${msg.out ? ' out' : ''}${msg.showBanner ? ' has-media' : ''}`}>
                    {msg.showBanner && activeBanner && (
                      <div className="tg-post-media">
                        <AssetMedia
                          src={activeBanner.src}
                          alt={activeBanner.name}
                          mediaType={activeBanner.mediaType}
                          className="tg-post-media-el"
                        />
                      </div>
                    )}
                    <div className="tg-bubble-inner">
                      {msg.senderName && !msg.out && (
                        <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--tg-accent)', marginBottom: 4 }}>
                          {msg.senderName}
                        </div>
                      )}
                      <div>{msg.text}</div>

                      {activeChat.id === 'user-tg-channel' && msg.id === 'ch-1' && (
                        <div className="tg-reactions-row">
                          {reactions.map((r) => (
                            <button
                              key={r.emoji}
                              type="button"
                              className={`tg-reaction-pill${r.active ? ' active' : ''}`}
                              onClick={() => toggleReaction(r.emoji)}
                            >
                              <span>{r.emoji}</span>
                              <span>{r.count}</span>
                            </button>
                          ))}
                        </div>
                      )}

                      <div className="tg-msg-footer">
                        {msg.views && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                            <Eye size={11} /> {msg.views}
                          </span>
                        )}
                        <span>{msg.time}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <form className="tg-composer" onSubmit={sendMessage}>
              <input
                type="text"
                className="tg-composer-input"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={activeChat.isChannel ? 'Опубликовать пост в канал...' : 'Написать сообщение...'}
              />
              <button type="submit" className="tg-send-btn" aria-label="Отправить">
                <Send size={17} />
              </button>
            </form>
          </section>

          {/* 3. Right Column: Channel / Group Info */}
          {infoOpen && (
            <aside className="tg-info-col" aria-label="Информация">
              <div className="tg-info-top">
                <span>{activeChat.isChannel ? 'Информация о канале' : 'Информация о группе'}</span>
                <button
                  type="button"
                  className="tg-header-btn"
                  onClick={() => setInfoOpen(false)}
                  aria-label="Закрыть панель"
                >
                  <X size={17} />
                </button>
              </div>

              <div className="tg-info-hero">
                <button
                  type="button"
                  className="tg-reset-btn"
                  style={{ cursor: 'pointer' }}
                  onClick={() => setProfileLightbox(true)}
                  title="Открыть фото профиля"
                >
                  {renderAvatar(activeChat.avatarSrc, 72, activeChat.isUser)}
                </button>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 16, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {activeChat.title}
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--tg-text-muted)', marginTop: 3 }}>
                    {activeChat.subtitle}
                  </div>
                </div>
              </div>

              <div className="tg-info-section">
                <div className="tg-info-row">
                  <Info size={16} style={{ color: 'var(--tg-text-muted)', flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <div style={{ lineHeight: 1.4 }}>{activeChat.description}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--tg-text-muted)', marginTop: 2 }}>Описание</div>
                  </div>
                </div>

                <div className="tg-info-row">
                  <AtSign size={16} style={{ color: 'var(--tg-text-muted)', flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <div style={{ color: 'var(--tg-accent)', fontWeight: 500 }}>t.me/{activeChat.handle}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--tg-text-muted)', marginTop: 2 }}>Ссылка</div>
                  </div>
                </div>

                <div
                  className="tg-info-row"
                  style={{ alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}
                  onClick={() => setNotificationsOn((v) => !v)}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 12 }}>
                    <Bell size={16} style={{ color: 'var(--tg-text-muted)' }} />
                    <span>Уведомления</span>
                  </span>
                  <span className={`tg-switch${notificationsOn ? ' on' : ''}`} />
                </div>
              </div>

              <div className="tg-info-section" style={{ borderBottom: 'none' }}>
                <div className="tg-info-row">
                  <ImageIcon size={16} style={{ color: 'var(--tg-text-muted)' }} />
                  <span>{activeBanner && activeChat.isUser ? '2 медиафайла' : '128 фото и видео'}</span>
                </div>
                {activeChat.isUser && (
                  <div className="tg-shared-media">
                    <button
                      type="button"
                      className="tg-shared-thumb"
                      onClick={() => setProfileLightbox(true)}
                    >
                      <AssetMedia
                        src={activeIcon.src}
                        alt={activeIcon.name}
                        mediaType={activeIcon.mediaType}
                        className="tg-avatar-media"
                      />
                    </button>
                    {activeBanner && (
                      <button
                        type="button"
                        className="tg-shared-thumb"
                        onClick={() => setProfileLightbox(true)}
                      >
                        <AssetMedia
                          src={activeBanner.src}
                          alt={activeBanner.name}
                          mediaType={activeBanner.mediaType}
                          className="tg-avatar-media"
                        />
                      </button>
                    )}
                  </div>
                )}
                <div className="tg-info-row">
                  <Link2 size={16} style={{ color: 'var(--tg-text-muted)' }} />
                  <span>42 ссылки</span>
                </div>
                <div className="tg-info-row">
                  <Users size={16} style={{ color: 'var(--tg-text-muted)' }} />
                  <span>{activeChat.subtitle}</span>
                </div>
              </div>
            </aside>
          )}
        </div>

        {/* Full-bleed Telegram Profile Avatar Modal */}
        {profileLightbox && (
          <div className="platform-lightbox" onClick={() => setProfileLightbox(false)}>
            <article className="tg-mobile-card" onClick={(e) => e.stopPropagation()}>
              <div className="tg-mobile-hero">
                <button
                  type="button"
                  className="dc-profile-close"
                  onClick={() => setProfileLightbox(false)}
                  aria-label="Закрыть"
                >
                  <X size={16} />
                </button>
                {activeChat.isUser ? (
                  <AssetMedia
                    src={activeIcon.src}
                    alt={activeChat.title}
                    mediaType={activeIcon.mediaType}
                    className={`tg-avatar-media${shouldPixelate ? ' pixelated' : ''}`}
                  />
                ) : (
                  <img src={activeChat.avatarSrc} alt={activeChat.title} className="tg-avatar-media" />
                )}
                <div className="tg-mobile-hero-scrim">
                  <div style={{ fontSize: 20, fontWeight: 800, lineHeight: 1.15 }}>{activeChat.title}</div>
                  <div style={{ fontSize: 12.5, opacity: 0.85, marginTop: 3 }}>{activeChat.subtitle}</div>
                </div>
              </div>
              <div className="tg-info-section" style={{ borderBottom: 'none' }}>
                <div style={{ fontSize: 13, lineHeight: 1.45, color: 'var(--tg-text-secondary)' }}>
                  {activeChat.description}
                </div>
                <div style={{ fontSize: 13, color: 'var(--tg-accent)', fontWeight: 600 }}>
                  t.me/{activeChat.handle}
                </div>
              </div>
            </article>
          </div>
        )}
      </div>
    </div>
  )
}

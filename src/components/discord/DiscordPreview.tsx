import { useState } from 'react'
import {
  Hash,
  Headphones,
  Mic,
  MicOff,
  PhoneOff,
  PlusCircle,
  Settings,
  Shield,
  Sparkles,
  Users,
  Volume2,
  X,
} from 'lucide-react'
import { NEIGHBOR_DISCORD_USERS } from '../../data/socialDemos'
import type { AppTheme, DiscordStatus, MediaAsset, ModMetadata } from '../../types/playground'
import { AssetMedia } from '../shell/AssetMedia'

interface DiscordPreviewProps {
  theme: AppTheme
  activeIcon: MediaAsset
  activeBanner: MediaAsset | null
  metadata: ModMetadata
}

interface ChatMessage {
  id: string
  authorId: string
  authorName: string
  roleColor: string
  avatarSrc: string
  isUser: boolean
  time: string
  text: string
  replyTo?: { authorName: string; roleColor: string; avatarSrc: string; isUser: boolean; preview: string }
  showBannerAttachment?: boolean
}

interface ProfileTarget {
  id: string
  name: string
  handle: string
  avatarSrc: string
  isUser: boolean
  status: DiscordStatus
  bio: string
  roleLabel: string
  roleColor: string
  bannerColor: string
}

const STATUS_OPTIONS: { id: DiscordStatus; label: string; color: string }[] = [
  { id: 'online', label: 'В сети', color: '#23a55a' },
  { id: 'idle', label: 'Нет на месте', color: '#f0b232' },
  { id: 'dnd', label: 'Не беспокоить', color: '#f23f43' },
  { id: 'offline', label: 'Невидимка', color: '#80848e' },
]

const CHANNELS = [
  { id: 'showcase', name: 'showcase', topic: 'Показываем иконки, арты и свежие билды' },
  { id: 'announcements', name: 'announcements', topic: 'Официальные анонсы и обновления проекта' },
  { id: 'dev-updates', name: 'dev-updates', topic: 'Технические апдейты и devlog' },
  { id: 'general', name: 'general', topic: 'Общий чат сообщества' },
]

export function DiscordPreview({
  theme,
  activeIcon,
  activeBanner,
  metadata,
}: DiscordPreviewProps) {
  const [activeServer, setActiveServer] = useState<'dm' | 'user' | 'mc' | 'ui'>('user')
  const [activeChannel, setActiveChannel] = useState('showcase')
  const [status, setStatus] = useState<DiscordStatus>('online')
  const [showMembers, setShowMembers] = useState(true)
  const [muted, setMuted] = useState(false)
  const [deafened, setDeafened] = useState(false)
  const [inVoice, setInVoice] = useState(false)
  const [profilePopout, setProfilePopout] = useState<ProfileTarget | null>(null)
  const [fullProfileOpen, setFullProfileOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const [customMessages, setCustomMessages] = useState<Record<string, ChatMessage[]>>({})

  const shouldPixelate = activeIcon.diagnostics.isAutoPixelatedOnModrinth
  const handle = metadata.author.replace(/\s+/g, '_').toLowerCase() || 'denis_dev'
  const statusText = STATUS_OPTIONS.find((s) => s.id === status)?.label ?? 'В сети'

  const userProfile: ProfileTarget = {
    id: 'user',
    name: metadata.author || 'denis_dev',
    handle,
    avatarSrc: activeIcon.src,
    isUser: true,
    status,
    bio: metadata.summary,
    roleLabel: 'Developer',
    roleColor: '#42e686',
    bannerColor: activeIcon.diagnostics.dominantColor,
  }

  const openNeighborProfile = (idx: number) => {
    const u = NEIGHBOR_DISCORD_USERS[idx]
    if (!u) return
    setFullProfileOpen(false)
    setProfilePopout({
      id: u.id,
      name: u.name,
      handle: u.name.toLowerCase(),
      avatarSrc: u.avatarSrc,
      isUser: false,
      status: u.status,
      bio: u.activity ? `Сейчас: ${u.activity}` : 'Участник сообщества разработчиков.',
      roleLabel: 'Community',
      roleColor: u.roleColor,
      bannerColor: u.roleColor,
    })
  }

  const openUserProfile = () => {
    setFullProfileOpen(false)
    setProfilePopout(userProfile)
  }

  const renderAvatar = (
    src: string,
    size: number,
    options?: {
      isUser?: boolean
      dotStatus?: DiscordStatus
      cutoutBg?: string
      onClick?: () => void
    },
  ) => {
    const isUser = options?.isUser ?? false
    const dotStatus = options?.dotStatus
    const dotSize = size >= 100 ? 22 : size >= 72 ? 16 : 10
    const dotBorder = size >= 100 ? 5 : size >= 72 ? 4 : 3

    return (
      <div
        className={`dc-avatar-wrap${options?.onClick ? ' is-clickable' : ''}`}
        style={{ width: size, height: size }}
        onClick={options?.onClick}
      >
        <div className="dc-avatar-circle">
          {isUser ? (
            <AssetMedia
              src={src}
              alt={metadata.author}
              mediaType={activeIcon.mediaType}
              className={`dc-avatar-media${shouldPixelate ? ' pixelated' : ''}`}
            />
          ) : (
            <img src={src} alt="avatar" className="dc-avatar-media" draggable={false} />
          )}
        </div>
        {dotStatus && (
          <span
            className={`dc-status-dot status-${dotStatus}`}
            style={{
              width: dotSize,
              height: dotSize,
              border: `${dotBorder}px solid ${options?.cutoutBg ?? 'var(--dc-sidebar)'}`,
            }}
          />
        )}
      </div>
    )
  }

  const baseMessagesByChannel: Record<string, ChatMessage[]> = {
    showcase: [
      {
        id: 'm1',
        authorId: NEIGHBOR_DISCORD_USERS[0].id,
        authorName: NEIGHBOR_DISCORD_USERS[0].name,
        roleColor: NEIGHBOR_DISCORD_USERS[0].roleColor,
        avatarSrc: NEIGHBOR_DISCORD_USERS[0].avatarSrc,
        isUser: false,
        time: 'Сегодня, в 16:08',
        text: NEIGHBOR_DISCORD_USERS[0].message ?? '',
      },
      {
        id: 'm2',
        authorId: 'user',
        authorName: metadata.author,
        roleColor: '#42e686',
        avatarSrc: activeIcon.src,
        isUser: true,
        time: 'Сегодня, в 16:10',
        text: `Обновил оформление для ${metadata.title}! Как вам контраст и читаемость?`,
        showBannerAttachment: Boolean(activeBanner),
      },
      {
        id: 'm3',
        authorId: NEIGHBOR_DISCORD_USERS[1].id,
        authorName: NEIGHBOR_DISCORD_USERS[1].name,
        roleColor: NEIGHBOR_DISCORD_USERS[1].roleColor,
        avatarSrc: NEIGHBOR_DISCORD_USERS[1].avatarSrc,
        isUser: false,
        time: 'Сегодня, в 16:11',
        text: NEIGHBOR_DISCORD_USERS[1].message ?? '',
        replyTo: {
          authorName: metadata.author,
          roleColor: '#42e686',
          avatarSrc: activeIcon.src,
          isUser: true,
          preview: `Обновил оформление для ${metadata.title}!`,
        },
      },
    ],
    announcements: [
      {
        id: 'a1',
        authorId: 'user',
        authorName: metadata.author,
        roleColor: '#42e686',
        avatarSrc: activeIcon.src,
        isUser: true,
        time: 'Вчера, в 19:30',
        text: `Вышел новый релиз ${metadata.title}! ${metadata.summary}`,
        showBannerAttachment: Boolean(activeBanner),
      },
    ],
    'dev-updates': [
      {
        id: 'd1',
        authorId: NEIGHBOR_DISCORD_USERS[1].id,
        authorName: NEIGHBOR_DISCORD_USERS[1].name,
        roleColor: NEIGHBOR_DISCORD_USERS[1].roleColor,
        avatarSrc: NEIGHBOR_DISCORD_USERS[1].avatarSrc,
        isUser: false,
        time: 'Сегодня, в 14:20',
        text: 'Оптимизировали загрузку ассетов и обновили совместимость под 1.21.4.',
      },
      {
        id: 'd2',
        authorId: 'user',
        authorName: metadata.author,
        roleColor: '#42e686',
        avatarSrc: activeIcon.src,
        isUser: true,
        time: 'Сегодня, в 14:25',
        text: 'Супер, выкладываю тестовую сборку сегодня вечером.',
      },
    ],
    general: [
      {
        id: 'g1',
        authorId: NEIGHBOR_DISCORD_USERS[3].id,
        authorName: NEIGHBOR_DISCORD_USERS[3].name,
        roleColor: NEIGHBOR_DISCORD_USERS[3].roleColor,
        avatarSrc: NEIGHBOR_DISCORD_USERS[3].avatarSrc,
        isUser: false,
        time: 'Сегодня, в 12:04',
        text: 'Всем привет! Кто сегодня вечером пойдёт тестить новый билд?',
      },
    ],
  }

  const serverTitle =
    activeServer === 'user'
      ? metadata.title
      : activeServer === 'mc'
        ? 'ModDev Hub'
        : activeServer === 'ui'
          ? 'Design Guild'
          : 'Личные сообщения'

  const channelKey = `${activeServer}:${activeChannel}`
  const visibleMessages = [
    ...(activeServer === 'dm'
      ? [
          {
            id: 'dm1',
            authorId: NEIGHBOR_DISCORD_USERS[0].id,
            authorName: NEIGHBOR_DISCORD_USERS[0].name,
            roleColor: NEIGHBOR_DISCORD_USERS[0].roleColor,
            avatarSrc: NEIGHBOR_DISCORD_USERS[0].avatarSrc,
            isUser: false,
            time: 'Сегодня, в 15:40',
            text: 'Привет! Скинешь новую аватарку и баннер, гляну как смотрятся?',
          },
          {
            id: 'dm2',
            authorId: 'user',
            authorName: metadata.author,
            roleColor: '#42e686',
            avatarSrc: activeIcon.src,
            isUser: true,
            time: 'Сегодня, в 15:42',
            text: 'Да, вот прямо сейчас тестирую вживую!',
            showBannerAttachment: Boolean(activeBanner),
          },
        ]
      : baseMessagesByChannel[activeChannel] ?? baseMessagesByChannel.showcase),
    ...(customMessages[channelKey] ?? []),
  ]

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault()
    const text = draft.trim()
    if (!text) return
    const now = new Date()
    const hh = String(now.getHours()).padStart(2, '0')
    const mm = String(now.getMinutes()).padStart(2, '0')
    const newMsg: ChatMessage = {
      id: `custom-${Date.now()}`,
      authorId: 'user',
      authorName: metadata.author || 'denis_dev',
      roleColor: '#42e686',
      avatarSrc: activeIcon.src,
      isUser: true,
      time: `Сегодня, в ${hh}:${mm}`,
      text,
    }
    setCustomMessages((prev) => ({
      ...prev,
      [channelKey]: [...(prev[channelKey] ?? []), newMsg],
    }))
    setDraft('')
  }

  const currentChannelMeta = CHANNELS.find((c) => c.id === activeChannel) ?? CHANNELS[0]

  return (
    <div className="dc-scope" data-dc-theme={theme}>
      <div className="dc-app dc-fullpage">
        <div className={`dc-workspace${showMembers ? '' : ' no-members'}`}>
          {/* 1. Left Server Rail */}
          <aside className="dc-rail" aria-label="Серверы Discord">
            <button
              type="button"
              className={`dc-server-btn is-blurple${activeServer === 'dm' ? ' active' : ''}`}
              onClick={() => setActiveServer('dm')}
              title="Личные сообщения"
            >
              <Sparkles size={20} />
            </button>

            <div className="dc-rail-divider" />

            <button
              type="button"
              className={`dc-server-btn${activeServer === 'user' ? ' active' : ''}`}
              onClick={() => setActiveServer('user')}
              title={metadata.title}
            >
              <AssetMedia
                src={activeIcon.src}
                alt={metadata.title}
                mediaType={activeIcon.mediaType}
                className={`dc-avatar-media${shouldPixelate ? ' pixelated' : ''}`}
              />
            </button>

            <button
              type="button"
              className={`dc-server-btn${activeServer === 'mc' ? ' active' : ''}`}
              onClick={() => setActiveServer('mc')}
              title="ModDev Hub"
            >
              MC
            </button>

            <button
              type="button"
              className={`dc-server-btn${activeServer === 'ui' ? ' active' : ''}`}
              onClick={() => setActiveServer('ui')}
              title="Design Guild"
            >
              UI
            </button>
          </aside>

          {/* 2. Channels / DM Sidebar */}
          <aside className="dc-channels-col">
            {activeServer === 'user' && activeBanner ? (
              <div className="dc-guild-banner-header">
                <AssetMedia
                  src={activeBanner.src}
                  alt={`${metadata.title} server banner`}
                  mediaType={activeBanner.mediaType}
                  className="dc-guild-banner-media"
                />
                <div className="dc-guild-banner-scrim">
                  <span>{metadata.title}</span>
                </div>
              </div>
            ) : (
              <div className="dc-guild-header">
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {serverTitle}
                </span>
              </div>
            )}

            <div className="dc-channels-list">
              {activeServer === 'dm' ? (
                <>
                  <div className="dc-cat-label">Личные сообщения</div>
                  {NEIGHBOR_DISCORD_USERS.slice(0, 4).map((u, idx) => (
                    <button
                      key={u.id}
                      type="button"
                      className={`dc-channel-item dc-channel-btn${idx === 0 ? ' active' : ''}`}
                      onClick={() => openNeighborProfile(idx)}
                    >
                      {renderAvatar(u.avatarSrc, 28, { dotStatus: u.status, cutoutBg: 'var(--dc-sidebar)' })}
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {u.name}
                      </span>
                    </button>
                  ))}
                </>
              ) : (
                <>
                  <div className="dc-cat-label">Текстовые каналы</div>
                  {CHANNELS.map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      className={`dc-channel-item dc-channel-btn${activeChannel === ch.id ? ' active' : ''}`}
                      onClick={() => setActiveChannel(ch.id)}
                    >
                      <Hash size={16} />
                      <span>{ch.name}</span>
                    </button>
                  ))}

                  <div className="dc-cat-label" style={{ marginTop: 12 }}>
                    Голосовые каналы
                  </div>
                  <button
                    type="button"
                    className={`dc-channel-item dc-channel-btn${inVoice ? ' active' : ''}`}
                    onClick={() => setInVoice((v) => !v)}
                  >
                    <Volume2 size={16} />
                    <span>Lounge</span>
                  </button>
                  {inVoice && (
                    <div className="dc-voice-member">
                      {renderAvatar(activeIcon.src, 22, { isUser: true })}
                      <span>{metadata.author}</span>
                    </div>
                  )}
                </>
              )}
            </div>

            {inVoice && (
              <div className="dc-voice-connected">
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#23a55a' }}>
                    Голосовая связь подключена
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--dc-text-muted)' }}>Lounge / {serverTitle}</div>
                </div>
                <button
                  type="button"
                  className="dc-icon-btn"
                  onClick={() => setInVoice(false)}
                  title="Отключиться"
                >
                  <PhoneOff size={15} />
                </button>
              </div>
            )}

            {/* Bottom-Left User Panel */}
            <div className="dc-user-area">
              <button
                type="button"
                className="dc-user-area-profile dc-reset-btn"
                onClick={openUserProfile}
                title="Открыть профиль и сменить статус"
              >
                {renderAvatar(activeIcon.src, 32, {
                  isUser: true,
                  dotStatus: status,
                  cutoutBg: 'var(--dc-user-panel)',
                })}
                <div style={{ minWidth: 0, textAlign: 'left' }}>
                  <div className="dc-user-area-name">{metadata.author}</div>
                  <div className="dc-user-area-sub">{statusText}</div>
                </div>
              </button>
              <div className="dc-user-controls">
                <button
                  type="button"
                  className={`dc-icon-btn dc-reset-btn${muted ? ' is-danger' : ''}`}
                  onClick={() => setMuted((m) => !m)}
                  title={muted ? 'Включить микрофон' : 'Выключить микрофон'}
                >
                  {muted ? <MicOff size={15} /> : <Mic size={15} />}
                </button>
                <button
                  type="button"
                  className={`dc-icon-btn dc-reset-btn${deafened ? ' is-danger' : ''}`}
                  onClick={() => setDeafened((d) => !d)}
                  title="Звук"
                >
                  <Headphones size={15} />
                </button>
                <button
                  type="button"
                  className="dc-icon-btn dc-reset-btn"
                  onClick={openUserProfile}
                  title="Профиль"
                >
                  <Settings size={15} />
                </button>
              </div>
            </div>
          </aside>

          {/* 3. Center Chat Stream */}
          <section className="dc-chat-col">
            <div className="dc-chat-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                <Hash size={18} style={{ color: 'var(--dc-text-muted)', flexShrink: 0 }} />
                <span>{activeServer === 'dm' ? NEIGHBOR_DISCORD_USERS[0].name : currentChannelMeta.name}</span>
                {activeServer !== 'dm' && (
                  <span className="dc-header-topic">{currentChannelMeta.topic}</span>
                )}
              </div>
              <button
                type="button"
                className={`dc-icon-btn dc-reset-btn${showMembers ? ' is-active' : ''}`}
                onClick={() => setShowMembers((v) => !v)}
                title="Показать / скрыть список участников"
              >
                <Users size={17} />
              </button>
            </div>

            <div className="dc-messages">
              {visibleMessages.map((msg) => (
                <div key={msg.id} className="dc-msg-row">
                  {renderAvatar(msg.avatarSrc, 40, {
                    isUser: msg.isUser,
                    onClick: () => {
                      if (msg.isUser) {
                        openUserProfile()
                      } else {
                        const idx = NEIGHBOR_DISCORD_USERS.findIndex((u) => u.id === msg.authorId)
                        if (idx >= 0) openNeighborProfile(idx)
                      }
                    },
                  })}
                  <div style={{ minWidth: 0, flex: 1 }}>
                    {msg.replyTo && (
                      <div className="dc-reply-bar">
                        {renderAvatar(msg.replyTo.avatarSrc, 16, { isUser: msg.replyTo.isUser })}
                        <strong style={{ color: msg.replyTo.roleColor }}>@{msg.replyTo.authorName}</strong>
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {msg.replyTo.preview}
                        </span>
                      </div>
                    )}
                    <div className="dc-msg-header">
                      <button
                        type="button"
                        className="dc-msg-author dc-reset-btn"
                        style={{ color: msg.roleColor }}
                        onClick={() => {
                          if (msg.isUser) {
                            openUserProfile()
                          } else {
                            const idx = NEIGHBOR_DISCORD_USERS.findIndex((u) => u.id === msg.authorId)
                            if (idx >= 0) openNeighborProfile(idx)
                          }
                        }}
                      >
                        {msg.authorName}
                      </button>
                      <span className="dc-msg-time">{msg.time}</span>
                    </div>
                    <div className="dc-msg-text">{msg.text}</div>
                    {msg.showBannerAttachment && activeBanner && (
                      <div className="dc-msg-attachment">
                        <AssetMedia
                          src={activeBanner.src}
                          alt={activeBanner.name}
                          mediaType={activeBanner.mediaType}
                          className="dc-msg-attachment-media"
                        />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <form className="dc-chat-input-wrap" onSubmit={sendMessage}>
              <div className="dc-chat-input-box">
                <PlusCircle size={19} style={{ color: 'var(--dc-text-muted)', flexShrink: 0 }} />
                <input
                  type="text"
                  className="dc-chat-input-field"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={
                    activeServer === 'dm'
                      ? `Написать @${NEIGHBOR_DISCORD_USERS[0].name}`
                      : `Написать #${currentChannelMeta.name}`
                  }
                />
              </div>
            </form>
          </section>

          {/* 4. Right Member List */}
          {showMembers && (
            <aside className="dc-members-col" aria-label="Участники">
              <div className="dc-cat-label">Разработчики — 1</div>
              <button
                type="button"
                className="dc-member-row dc-reset-btn"
                onClick={openUserProfile}
              >
                {renderAvatar(activeIcon.src, 32, {
                  isUser: true,
                  dotStatus: status,
                  cutoutBg: 'var(--dc-sidebar)',
                })}
                <div style={{ minWidth: 0, textAlign: 'left' }}>
                  <div className="dc-member-name" style={{ color: '#42e686' }}>
                    {metadata.author}
                  </div>
                  <div className="dc-member-activity">Играет в Minecraft</div>
                </div>
              </button>

              <div className="dc-cat-label" style={{ marginTop: 10 }}>
                В сети — 4
              </div>
              {NEIGHBOR_DISCORD_USERS.slice(0, 4).map((u, idx) => (
                <button
                  key={u.id}
                  type="button"
                  className="dc-member-row dc-reset-btn"
                  onClick={() => openNeighborProfile(idx)}
                >
                  {renderAvatar(u.avatarSrc, 32, {
                    dotStatus: u.status,
                    cutoutBg: 'var(--dc-sidebar)',
                  })}
                  <div style={{ minWidth: 0, textAlign: 'left' }}>
                    <div className="dc-member-name" style={{ color: u.roleColor }}>
                      {u.name}
                    </div>
                    {u.activity && <div className="dc-member-activity">{u.activity}</div>}
                  </div>
                </button>
              ))}

              <div className="dc-cat-label" style={{ marginTop: 10 }}>
                Не в сети — 1
              </div>
              <button
                type="button"
                className="dc-member-row dc-reset-btn"
                style={{ opacity: 0.45 }}
                onClick={() => openNeighborProfile(4)}
              >
                {renderAvatar(NEIGHBOR_DISCORD_USERS[4].avatarSrc, 32)}
                <div className="dc-member-name">{NEIGHBOR_DISCORD_USERS[4].name}</div>
              </button>
            </aside>
          )}
        </div>

        {/* Interactive Profile Popout / Full Modal */}
        {profilePopout && (
          <div className="dc-modal-overlay" onClick={() => setProfilePopout(null)}>
            <article
              className={`dc-profile-card${fullProfileOpen ? ' is-modal' : ''}`}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className="dc-profile-banner"
                style={{ background: profilePopout.bannerColor }}
              >
                {profilePopout.isUser && activeBanner && (
                  <AssetMedia
                    src={activeBanner.src}
                    alt="Profile Banner"
                    mediaType={activeBanner.mediaType}
                    className="dc-avatar-media"
                  />
                )}
                <button
                  type="button"
                  className="dc-profile-close"
                  onClick={() => setProfilePopout(null)}
                  aria-label="Закрыть"
                >
                  <X size={15} />
                </button>
              </div>

              <div className="dc-profile-body">
                <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 10 }}>
                  <div
                    className="dc-profile-avatar-anchor"
                    style={{ cursor: 'pointer' }}
                    onClick={() => setFullProfileOpen((v) => !v)}
                    title={fullProfileOpen ? 'Компактный вид' : 'Открыть полный профиль'}
                  >
                    {renderAvatar(profilePopout.avatarSrc, fullProfileOpen ? 120 : 80, {
                      isUser: profilePopout.isUser,
                      dotStatus: profilePopout.isUser ? status : profilePopout.status,
                      cutoutBg: 'var(--dc-profile-bg)',
                    })}
                  </div>

                  <button
                    type="button"
                    className="dc-profile-expand-btn"
                    onClick={() => setFullProfileOpen((v) => !v)}
                  >
                    {fullProfileOpen ? 'Компактно' : 'Полный профиль'}
                  </button>
                </div>

                <div className="dc-profile-inner">
                  <div>
                    <div style={{ fontSize: fullProfileOpen ? 21 : 18, fontWeight: 800, color: 'var(--dc-text-primary)' }}>
                      {profilePopout.name}
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--dc-text-muted)' }}>@{profilePopout.handle}</div>
                  </div>

                  {profilePopout.isUser && (
                    <div style={{ borderTop: '1px solid var(--dc-border)', paddingTop: 10 }}>
                      <div className="dc-profile-sec-label">Статус</div>
                      <div className="dc-status-picker">
                        {STATUS_OPTIONS.map((st) => (
                          <button
                            key={st.id}
                            type="button"
                            className={status === st.id ? 'active' : ''}
                            onClick={() => setStatus(st.id)}
                          >
                            <span className="dc-status-mini" style={{ background: st.color }} />
                            <span>{st.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div style={{ borderTop: '1px solid var(--dc-border)', paddingTop: 10 }}>
                    <div className="dc-profile-sec-label">О себе</div>
                    <div style={{ fontSize: 13, lineHeight: 1.45 }}>{profilePopout.bio}</div>
                  </div>

                  <div>
                    <div className="dc-profile-sec-label">Роли</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                      <span className="dc-role-chip">
                        <Shield size={11} color={profilePopout.roleColor} /> {profilePopout.roleLabel}
                      </span>
                      {profilePopout.isUser && (
                        <span className="dc-role-chip">
                          <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#5865f2' }} />
                          Creator
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </article>
          </div>
        )}
      </div>
    </div>
  )
}

import { Hash, Headphones, Mic, Settings, Shield, Sparkles } from 'lucide-react'
import { NEIGHBOR_DISCORD_USERS } from '../../data/socialDemos'
import type {
  DiscordPageView,
  DiscordStatus,
  DiscordTheme,
  IconAsset,
  ModMetadata,
  PreviewSettings,
} from '../../types/playground'
import { AssetMedia } from '../shell/AssetMedia'
import { PresetBadge } from '../shell/PresetBadge'

interface DiscordPreviewProps {
  view: DiscordPageView
  activeAsset: IconAsset
  metadata: ModMetadata
  settings: PreviewSettings
  onChangeStatus: (status: DiscordStatus) => void
}

const STATUS_OPTIONS: { id: DiscordStatus; label: string; color: string }[] = [
  { id: 'online', label: 'В сети', color: '#23a55a' },
  { id: 'idle', label: 'Нет на месте', color: '#f0b232' },
  { id: 'dnd', label: 'Не беспокоить', color: '#f23f43' },
  { id: 'offline', label: 'Невидимка', color: '#80848e' },
]

export function DiscordPreview({
  view,
  activeAsset,
  metadata,
  settings,
  onChangeStatus,
}: DiscordPreviewProps) {
  const shouldPixelate =
    settings.rendering === 'pixelated'
      ? true
      : settings.rendering === 'smooth'
        ? false
        : activeAsset.diagnostics.isAutoPixelatedOnModrinth

  const handle = metadata.author.replace(/\s+/g, '_').toLowerCase() || 'denis_dev'
  const statusText =
    STATUS_OPTIONS.find((s) => s.id === settings.discordStatus)?.label ?? 'В сети'

  const renderDiscordAvatar = (
    src: string,
    size: number,
    options?: {
      isUser?: boolean
      status?: DiscordStatus
      cutoutBg?: string
      hideSpecPill?: boolean
    },
  ) => {
    const isUser = options?.isUser ?? false
    const status = options?.status
    const dotSize = size >= 100 ? 22 : size >= 72 ? 16 : 10
    const dotBorder = size >= 100 ? 5 : size >= 72 ? 4 : 3

    const circle = (
      <div className="dc-avatar-wrap" style={{ width: size, height: size }}>
        <div
          className={`dc-avatar-circle${isUser && settings.showCheckerboard ? ' checkerboard-bg' : ''}`}
        >
          {isUser ? (
            <AssetMedia
              src={src}
              alt={metadata.author}
              mediaType={activeAsset.mediaType}
              className={`dc-avatar-media${shouldPixelate ? ' pixelated' : ''}`}
              playing={settings.videoPlaying}
              playbackRate={settings.videoPlaybackRate}
            />
          ) : (
            <img src={src} alt="user" className="dc-avatar-media" draggable={false} />
          )}
        </div>
        {status && (
          <span
            className={`dc-status-dot status-${status}`}
            style={{
              width: dotSize,
              height: dotSize,
              border: `${dotBorder}px solid ${options?.cutoutBg ?? 'var(--dc-sidebar)'}`,
            }}
          />
        )}
      </div>
    )

    if (!isUser) return circle

    return (
      <PresetBadge
        label={size >= 64 ? `${size}px` : `${size}px`}
        fullSpecTitle={`Discord Avatar · ${size}×${size}px · border-radius: 50%${status ? ` · status: ${status}` : ''}`}
        radiusCss="50%"
        pillPosition={status ? 'top' : 'bottom'}
        showSpecs={settings.showSpecs}
        hideSpecPill={options?.hideSpecPill || size < 44}
        showSafeZone={settings.showSafeZone}
      >
        {circle}
      </PresetBadge>
    )
  }

  return (
    <div className="dc-scope" data-dc-theme={settings.discordTheme}>
      <div className="dc-app">
        {/* Status Bar for quick testing of Discord presence dot overlap */}
        <div
          style={{
            padding: '8px 16px',
            background: 'var(--dc-rail)',
            borderBottom: '1px solid var(--dc-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
            fontSize: 12,
          }}
        >
          <span style={{ color: 'var(--dc-text-muted)', fontWeight: 600 }}>
            Discord Client Preview · Чат (40px), Участники (32px), Панель снизу (32px), Профиль (80px)
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ color: 'var(--dc-text-muted)' }}>Статус:</span>
            <div className="segmented">
              {STATUS_OPTIONS.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  className={settings.discordStatus === st.id ? 'active' : ''}
                  onClick={() => onChangeStatus(st.id)}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                >
                  <span
                    style={{
                      width: 7,
                      height: 7,
                      borderRadius: '50%',
                      background: st.color,
                    }}
                  />
                  {st.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {view === 'workspace' && (
          <div className="dc-workspace">
            {/* 1. Left Server Rail (48px server icon preview!) */}
            <aside className="dc-rail" aria-label="Серверы Discord">
              <div className="dc-server-btn is-blurple">
                <Sparkles size={20} />
              </div>
              <div className="dc-rail-divider" />
              <PresetBadge
                label="48 r16"
                fullSpecTitle="Discord Active Server Icon · 48×48px · border-radius: 16px"
                radiusCss="16px"
                showSpecs={settings.showSpecs}
                hideSpecPill
                showSafeZone={settings.showSafeZone}
              >
                <div
                  className={`dc-server-btn active${settings.showCheckerboard ? ' checkerboard-bg' : ''}`}
                  title="Активная иконка сервера (48×48 · r:16px)"
                >
                  <AssetMedia
                    src={activeAsset.src}
                    alt={metadata.title}
                    mediaType={activeAsset.mediaType}
                    className={`dc-avatar-media${shouldPixelate ? ' pixelated' : ''}`}
                    playing={settings.videoPlaying}
                    playbackRate={settings.videoPlaybackRate}
                  />
                </div>
              </PresetBadge>
              <div className="dc-server-btn">MC</div>
              <div className="dc-server-btn">UI</div>
            </aside>

            {/* 2. Channel List + Bottom-Left User Area (32px) */}
            <aside className="dc-channels-col">
              <div className="dc-guild-header">
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {metadata.title}
                </span>
              </div>

              <div className="dc-channels-list">
                <div className="dc-cat-label">Текстовые каналы</div>
                <div className="dc-channel-item active">
                  <Hash size={16} /> showcase
                </div>
                <div className="dc-channel-item">
                  <Hash size={16} /> announcements
                </div>
                <div className="dc-channel-item">
                  <Hash size={16} /> dev-updates
                </div>
                <div className="dc-channel-item">
                  <Hash size={16} /> feedback
                </div>
              </div>

              {/* Exact Bottom-Left User Area (32x32 + Nickname + Mic/Deafen/Settings) */}
              <div className="dc-user-area">
                <div className="dc-user-area-profile">
                  {renderDiscordAvatar(activeAsset.src, 32, {
                    isUser: true,
                    status: settings.discordStatus,
                    cutoutBg: 'var(--dc-user-panel)',
                    hideSpecPill: true,
                  })}
                  <div style={{ minWidth: 0 }}>
                    <div className="dc-user-area-name">{metadata.author}</div>
                    <div className="dc-user-area-sub">{statusText}</div>
                  </div>
                </div>
                <div className="dc-user-controls">
                  <span className="dc-icon-btn">
                    <Mic size={15} />
                  </span>
                  <span className="dc-icon-btn">
                    <Headphones size={15} />
                  </span>
                  <span className="dc-icon-btn">
                    <Settings size={15} />
                  </span>
                </div>
              </div>
            </aside>

            {/* 3. Center Chat Stream (40x40 message avatars + 16x16 reply) */}
            <section className="dc-chat-col">
              <div className="dc-chat-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Hash size={18} style={{ color: 'var(--dc-text-muted)' }} />
                  <span>showcase</span>
                </div>
                <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--dc-text-muted)' }}>
                  Аватары в чате: 40×40px
                </span>
              </div>

              <div className="dc-messages">
                <div className="dc-msg-row">
                  {renderDiscordAvatar(NEIGHBOR_DISCORD_USERS[0].avatarSrc, 40)}
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div className="dc-msg-header">
                      <span className="dc-msg-author" style={{ color: NEIGHBOR_DISCORD_USERS[0].roleColor }}>
                        {NEIGHBOR_DISCORD_USERS[0].name}
                      </span>
                      <span className="dc-msg-time">{NEIGHBOR_DISCORD_USERS[0].time}</span>
                    </div>
                    <div className="dc-msg-text">{NEIGHBOR_DISCORD_USERS[0].message}</div>
                  </div>
                </div>

                {/* User's own message (40px) */}
                <div className="dc-msg-row is-user">
                  {renderDiscordAvatar(activeAsset.src, 40, { isUser: true, hideSpecPill: true })}
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div className="dc-msg-header">
                      <span className="dc-msg-author" style={{ color: '#42e686' }}>
                        {metadata.author}
                      </span>
                      <span className="dc-msg-time">Сегодня, в 16:10</span>
                    </div>
                    <div className="dc-msg-text">
                      Обновил аватарку и иконку для <strong>{metadata.title}</strong>! Проверяю читаемость в чате 40px, в списке справа 32px и в панели слева-снизу.
                    </div>
                  </div>
                </div>

                {/* Neighbor replying to user (shows 16px mini reply avatar!) */}
                <div className="dc-msg-row">
                  {renderDiscordAvatar(NEIGHBOR_DISCORD_USERS[1].avatarSrc, 40)}
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div className="dc-reply-bar">
                      {renderDiscordAvatar(activeAsset.src, 16, { isUser: true, hideSpecPill: true })}
                      <strong style={{ color: '#42e686' }}>@{metadata.author}</strong>
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        Обновил аватарку и иконку...
                      </span>
                    </div>
                    <div className="dc-msg-header">
                      <span className="dc-msg-author" style={{ color: NEIGHBOR_DISCORD_USERS[1].roleColor }}>
                        {NEIGHBOR_DISCORD_USERS[1].name}
                      </span>
                      <span className="dc-msg-time">{NEIGHBOR_DISCORD_USERS[1].time}</span>
                    </div>
                    <div className="dc-msg-text">{NEIGHBOR_DISCORD_USERS[1].message}</div>
                  </div>
                </div>

                <div className="dc-msg-row is-user">
                  {renderDiscordAvatar(activeAsset.src, 40, { isUser: true, hideSpecPill: true })}
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div className="dc-msg-header">
                      <span className="dc-msg-author" style={{ color: '#42e686' }}>
                        {metadata.author}
                      </span>
                      <span className="dc-msg-time">Сегодня, в 16:12</span>
                    </div>
                    <div className="dc-msg-text">{metadata.summary}</div>
                  </div>
                </div>
              </div>

              <div className="dc-chat-input-wrap">
                <div className="dc-chat-input">Написать #showcase</div>
              </div>
            </section>

            {/* 4. Right Member List (32x32 avatars with status cutout) */}
            <aside className="dc-members-col" aria-label="Участники справа">
              <div className="dc-cat-label">Разработчики — 1</div>
              <div className="dc-member-row is-user">
                {renderDiscordAvatar(activeAsset.src, 32, {
                  isUser: true,
                  status: settings.discordStatus,
                  cutoutBg: 'var(--dc-sidebar)',
                  hideSpecPill: true,
                })}
                <div style={{ minWidth: 0 }}>
                  <div className="dc-member-name" style={{ color: '#42e686' }}>
                    {metadata.author}
                  </div>
                  <div className="dc-member-activity">Играет в Minecraft</div>
                </div>
              </div>

              <div className="dc-cat-label" style={{ marginTop: 10 }}>
                В сети — 4
              </div>
              {NEIGHBOR_DISCORD_USERS.slice(0, 4).map((u) => (
                <div key={u.id} className="dc-member-row">
                  {renderDiscordAvatar(u.avatarSrc, 32, {
                    status: u.status,
                    cutoutBg: 'var(--dc-sidebar)',
                  })}
                  <div style={{ minWidth: 0 }}>
                    <div className="dc-member-name" style={{ color: u.roleColor }}>
                      {u.name}
                    </div>
                    {u.activity && <div className="dc-member-activity">{u.activity}</div>}
                  </div>
                </div>
              ))}

              <div className="dc-cat-label" style={{ marginTop: 10 }}>
                Не в сети — 1
              </div>
              <div className="dc-member-row" style={{ opacity: 0.45 }}>
                {renderDiscordAvatar(NEIGHBOR_DISCORD_USERS[4].avatarSrc, 32)}
                <div className="dc-member-name">{NEIGHBOR_DISCORD_USERS[4].name}</div>
              </div>
            </aside>
          </div>
        )}

        {view === 'profile' && (
          <div className="dc-profile-stage">
            {/* Compact Profile Popout (80px avatar) */}
            <article className="dc-profile-card">
              <div
                className="dc-profile-banner"
                style={{ background: activeAsset.diagnostics.dominantColor }}
              />
              <div className="dc-profile-body">
                <div className="dc-profile-avatar-anchor">
                  {renderDiscordAvatar(activeAsset.src, 80, {
                    isUser: true,
                    status: settings.discordStatus,
                    cutoutBg: 'var(--dc-profile-bg)',
                  })}
                </div>

                <div className="dc-profile-inner">
                  <div>
                    <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--dc-text-primary)' }}>
                      {metadata.author}
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--dc-text-muted)' }}>@{handle}</div>
                  </div>

                  <div style={{ borderTop: '1px solid var(--dc-border)', paddingTop: 10 }}>
                    <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', color: 'var(--dc-text-muted)', marginBottom: 4 }}>
                      О себе
                    </div>
                    <div style={{ fontSize: 13, lineHeight: 1.4 }}>{metadata.summary}</div>
                  </div>

                  <div>
                    <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', color: 'var(--dc-text-muted)', marginBottom: 6 }}>
                      Роли
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                      <span className="dc-role-chip">
                        <Shield size={11} color="#42e686" /> Developer
                      </span>
                      <span className="dc-role-chip">
                        <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#5865f2' }} />
                        Creator
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </article>

            {/* Full Profile Modal (120px avatar) */}
            <article className="dc-profile-card is-modal">
              <div
                className="dc-profile-banner"
                style={{
                  background: `linear-gradient(135deg, ${activeAsset.diagnostics.dominantColor} 0%, #1e1f22 100%)`,
                }}
              />
              <div className="dc-profile-body">
                <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12 }}>
                  <div className="dc-profile-avatar-anchor">
                    {renderDiscordAvatar(activeAsset.src, 120, {
                      isUser: true,
                      status: settings.discordStatus,
                      cutoutBg: 'var(--dc-profile-bg)',
                    })}
                  </div>
                  <button
                    type="button"
                    style={{
                      marginBottom: 14,
                      border: 'none',
                      borderRadius: 5,
                      background: '#248046',
                      color: '#fff',
                      fontWeight: 600,
                      fontSize: 13,
                      padding: '8px 16px',
                      cursor: 'pointer',
                    }}
                  >
                    Написать сообщение
                  </button>
                </div>

                <div className="dc-profile-inner">
                  <div>
                    <div style={{ fontSize: 21, fontWeight: 800, color: 'var(--dc-text-primary)' }}>
                      {metadata.author}
                    </div>
                    <div style={{ fontSize: 13.5, color: 'var(--dc-text-muted)' }}>
                      @{handle} • Профиль (120×120px)
                    </div>
                  </div>

                  <div style={{ fontSize: 13, lineHeight: 1.5, color: 'var(--dc-text-secondary)' }}>
                    {metadata.summary}
                  </div>
                </div>
              </div>
            </article>
          </div>
        )}

        {view === 'presets' && (
          <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: 12,
              }}
            >
              {(['dark', 'onyx', 'light'] as DiscordTheme[]).map((theme) => (
                <div
                  key={theme}
                  className="dc-scope"
                  data-dc-theme={theme}
                  style={{
                    background: 'var(--dc-chat)',
                    border: '1px solid var(--dc-border)',
                    borderRadius: 10,
                    padding: 16,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                  }}
                >
                  <span style={{ fontSize: 11.5, fontWeight: 700, textTransform: 'uppercase', color: 'var(--dc-text-muted)' }}>
                    Discord {theme}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: 14, flexWrap: 'wrap' }}>
                    {[80, 48, 40, 32, 16].map((px) => (
                      <div key={px} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5 }}>
                        {renderDiscordAvatar(activeAsset.src, px, {
                          isUser: true,
                          status: px === 80 || px === 32 ? settings.discordStatus : undefined,
                          cutoutBg: 'var(--dc-chat)',
                          hideSpecPill: true,
                        })}
                        <span style={{ fontFamily: 'var(--studio-mono)', fontSize: 10.5, color: 'var(--dc-text-muted)' }}>
                          {px}px
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

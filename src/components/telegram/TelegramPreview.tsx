import { useState } from 'react'
import {
  AtSign,
  Bell,
  Image,
  Info,
  Link2,
  Megaphone,
  Search,
  Users,
} from 'lucide-react'
import { NEIGHBOR_TG_CHATS } from '../../data/socialDemos'
import type {
  IconAsset,
  ModMetadata,
  PreviewSettings,
  TelegramPageView,
  TelegramTheme,
} from '../../types/playground'
import { AssetMedia } from '../shell/AssetMedia'
import { PresetBadge } from '../shell/PresetBadge'

interface TelegramPreviewProps {
  view: TelegramPageView
  activeAsset: IconAsset
  metadata: ModMetadata
  settings: PreviewSettings
}

export function TelegramPreview({
  view,
  activeAsset,
  metadata,
  settings,
}: TelegramPreviewProps) {
  const [entityMode, setEntityMode] = useState<'channel' | 'group'>('channel')
  const [clientDensity, setClientDensity] = useState<'web' | 'desktop'>('web')

  const listAvatarPx = clientDensity === 'web' ? 54 : 46
  const headerAvatarPx = clientDensity === 'web' ? 44 : 42
  const msgAvatarPx = clientDensity === 'web' ? 34 : 33

  const shouldPixelate =
    settings.rendering === 'pixelated'
      ? true
      : settings.rendering === 'smooth'
        ? false
        : activeAsset.diagnostics.isAutoPixelatedOnModrinth

  const handle = metadata.author.replace(/\s+/g, '_').toLowerCase() || 'aether_news'
  const subtitle = entityMode === 'channel' ? '12 480 подписчиков' : '348 участников, 42 в сети'

  const renderTgAvatar = (src: string, size: number, isUser = false, hideSpecPill = false) => {
    const circle = (
      <div
        className={`tg-avatar-circle${isUser && settings.showCheckerboard ? ' checkerboard-bg' : ''}`}
        style={{ width: size, height: size }}
      >
        {isUser ? (
          <AssetMedia
            src={src}
            alt={metadata.title}
            mediaType={activeAsset.mediaType}
            className={`tg-avatar-media${shouldPixelate ? ' pixelated' : ''}`}
            playing={settings.videoPlaying}
            playbackRate={settings.videoPlaybackRate}
          />
        ) : (
          <img src={src} alt="chat" className="tg-avatar-media" draggable={false} />
        )}
      </div>
    )

    if (!isUser) return circle

    return (
      <PresetBadge
        label={size >= 64 ? `${size}px · 50%` : `${size}px`}
        fullSpecTitle={`Telegram Avatar · ${size}×${size}px · border-radius: 50% · object-fit: cover`}
        radiusCss="50%"
        showSpecs={settings.showSpecs}
        hideSpecPill={hideSpecPill || size < 48}
        showSafeZone={settings.showSafeZone}
      >
        {circle}
      </PresetBadge>
    )
  }

  const chatRows = [
    ...NEIGHBOR_TG_CHATS.slice(0, settings.userCardPosition),
    {
      id: 'user-tg-chat',
      title: metadata.title,
      isChannel: entityMode === 'channel',
      lastMessage: metadata.summary,
      time: '16:12',
      unread: 1,
      avatarSrc: activeAsset.src,
      isUser: true,
    },
    ...NEIGHBOR_TG_CHATS.slice(settings.userCardPosition),
  ]

  return (
    <div className="tg-scope" data-tg-theme={settings.telegramTheme}>
      <div className="tg-app">
        {/* Mode Switcher Bar */}
        <div
          style={{
            padding: '8px 16px',
            background: 'var(--tg-panel)',
            borderBottom: '1px solid var(--tg-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
            fontSize: 12,
          }}
        >
          <span style={{ color: 'var(--tg-text-muted)', fontWeight: 600 }}>
            Telegram {clientDensity === 'web' ? 'Web A' : 'Desktop'} · Список ({listAvatarPx}px), Шапка ({headerAvatarPx}px), Сообщение ({msgAvatarPx}px), Инфа (72 / 120px)
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <div className="segmented">
              <button
                type="button"
                className={clientDensity === 'web' ? 'active' : ''}
                onClick={() => setClientDensity('web')}
              >
                Web (54px)
              </button>
              <button
                type="button"
                className={clientDensity === 'desktop' ? 'active' : ''}
                onClick={() => setClientDensity('desktop')}
              >
                Desktop (46px)
              </button>
            </div>
            <div className="segmented">
              <button
                type="button"
                className={entityMode === 'channel' ? 'active' : ''}
                onClick={() => setEntityMode('channel')}
              >
                Канал
              </button>
              <button
                type="button"
                className={entityMode === 'group' ? 'active' : ''}
                onClick={() => setEntityMode('group')}
              >
                Чат / Группа
              </button>
            </div>
          </div>
        </div>

        {view === 'workspace' && (
          <div className="tg-workspace">
            {/* 1. Left Column: Chat / Channel List (54px circles) */}
            <aside className="tg-list-col" aria-label="Список каналов и чатов">
              <div className="tg-search-bar">
                <div className="tg-search-input">
                  <Search size={14} />
                  <span>Поиск</span>
                </div>
              </div>

              <div className="tg-folders">
                <span className="tg-folder-tab active">Все</span>
                <span className="tg-folder-tab">Каналы</span>
                <span className="tg-folder-tab">Чаты</span>
              </div>

              <div className="tg-chat-list">
                {chatRows.map((row) => {
                  const isUser = 'isUser' in row && row.isUser
                  return (
                    <div key={row.id} className={`tg-chat-row${isUser ? ' active' : ''}`}>
                      {renderTgAvatar(row.avatarSrc, listAvatarPx, isUser, true)}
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
                          {row.unread && (
                            <span className={`tg-unread-pill${'muted' in row && row.muted ? ' muted' : ''}`}>
                              {row.unread}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </aside>

            {/* 2. Center Column: Chat Header (42px) + Feed */}
            <section className="tg-chat-col">
              <header className="tg-chat-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: 11, minWidth: 0 }}>
                  {renderTgAvatar(activeAsset.src, headerAvatarPx, true, true)}
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 14.5, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {metadata.title}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--tg-text-muted)' }}>{subtitle}</div>
                  </div>
                </div>
                <Search size={16} style={{ color: 'var(--tg-text-muted)' }} />
              </header>

              <div className="tg-messages">
                <div className="tg-group-msg-row">
                  {renderTgAvatar(activeAsset.src, msgAvatarPx, true, true)}
                  <div className="tg-bubble">
                    <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--tg-accent)', marginBottom: 4 }}>
                      {metadata.title}
                    </div>
                    <div>{metadata.summary}</div>
                    <div style={{ fontSize: 11, color: 'var(--tg-text-muted)', textAlign: 'right', marginTop: 4 }}>
                      16:12
                    </div>
                  </div>
                </div>

                <div className="tg-bubble out">
                  <div>Отлично выглядит в списке каналов 54×54px и в правой панели информации!</div>
                  <div style={{ fontSize: 11, opacity: 0.7, textAlign: 'right', marginTop: 4 }}>16:13</div>
                </div>
              </div>
            </section>

            {/* 3. Right Column: Channel / Chat Info Panel (72px avatar) */}
            <aside className="tg-info-col" aria-label="Информация о канале">
              <div className="tg-info-top">
                {entityMode === 'channel' ? 'Информация о канале' : 'Информация о группе'}
              </div>

              <div className="tg-info-hero">
                {renderTgAvatar(activeAsset.src, 72, true)}
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 16, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {metadata.title}
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--tg-text-muted)', marginTop: 3 }}>
                    {subtitle}
                  </div>
                </div>
              </div>

              <div className="tg-info-section">
                <div className="tg-info-row">
                  <Info size={16} style={{ color: 'var(--tg-text-muted)', flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <div style={{ lineHeight: 1.4 }}>{metadata.summary}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--tg-text-muted)', marginTop: 2 }}>Описание</div>
                  </div>
                </div>

                <div className="tg-info-row">
                  <AtSign size={16} style={{ color: 'var(--tg-text-muted)', flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <div style={{ color: 'var(--tg-accent)', fontWeight: 500 }}>t.me/{handle}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--tg-text-muted)', marginTop: 2 }}>Ссылка</div>
                  </div>
                </div>

                <div className="tg-info-row" style={{ alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 12 }}>
                    <Bell size={16} style={{ color: 'var(--tg-text-muted)' }} />
                    <span>Уведомления</span>
                  </span>
                  <span className="switch on" />
                </div>
              </div>

              <div className="tg-info-section" style={{ borderBottom: 'none' }}>
                <div className="tg-info-row">
                  <Image size={16} style={{ color: 'var(--tg-text-muted)' }} />
                  <span>128 фото и видео</span>
                </div>
                <div className="tg-info-row">
                  <Link2 size={16} style={{ color: 'var(--tg-text-muted)' }} />
                  <span>42 ссылки</span>
                </div>
                <div className="tg-info-row">
                  <Users size={16} style={{ color: 'var(--tg-text-muted)' }} />
                  <span>{subtitle}</span>
                </div>
              </div>
            </aside>
          </div>
        )}

        {view === 'info' && (
          <div
            style={{
              padding: 24,
              background: 'var(--tg-chat-bg)',
              flex: 1,
              display: 'flex',
              flexWrap: 'wrap',
              gap: 24,
              alignItems: 'flex-start',
              justifyContent: 'center',
            }}
          >
            {/* Telegram Desktop Profile Card (120px Circle) */}
            <article className="tg-mobile-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--tg-text-muted)', textTransform: 'uppercase' }}>
                Desktop — Профиль канала / чата (120px круг)
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, textAlign: 'center' }}>
                {renderTgAvatar(activeAsset.src, 120, true)}
                <div>
                  <div style={{ fontSize: 19, fontWeight: 700 }}>{metadata.title}</div>
                  <div style={{ fontSize: 13, color: 'var(--tg-text-muted)', marginTop: 2 }}>{subtitle}</div>
                </div>
              </div>
              <div style={{ borderTop: '1px solid var(--tg-divider)', paddingTop: 12, fontSize: 13, lineHeight: 1.5, color: 'var(--tg-text-secondary)' }}>
                {metadata.summary}
              </div>
              <div style={{ fontSize: 13, color: 'var(--tg-accent)', fontWeight: 600 }}>t.me/{handle}</div>
            </article>

            {/* Telegram Mobile Full-Bleed Square Profile Hero */}
            <article className="tg-mobile-card">
              <PresetBadge
                label="Mobile Hero 1:1"
                fullSpecTitle="Telegram Mobile Profile Header · Full-bleed 1:1 square with bottom text scrim"
                radiusCss="0px"
                pillPosition="top"
                showSpecs={settings.showSpecs}
                showSafeZone={settings.showSafeZone}
                fill
              >
                <div className={`tg-mobile-hero${settings.showCheckerboard ? ' checkerboard-bg' : ''}`}>
                  <AssetMedia
                    src={activeAsset.src}
                    alt={metadata.title}
                    mediaType={activeAsset.mediaType}
                    className={`tg-avatar-media${shouldPixelate ? ' pixelated' : ''}`}
                    playing={settings.videoPlaying}
                    playbackRate={settings.videoPlaybackRate}
                  />
                  <div className="tg-mobile-hero-scrim">
                    <div style={{ fontSize: 20, fontWeight: 800, lineHeight: 1.15 }}>{metadata.title}</div>
                    <div style={{ fontSize: 12.5, opacity: 0.85, marginTop: 3 }}>{subtitle}</div>
                  </div>
                </div>
              </PresetBadge>

              <div className="tg-info-section" style={{ borderBottom: 'none' }}>
                <div style={{ fontSize: 12, color: 'var(--tg-text-muted)' }}>
                  На мобильном Telegram при открытии профиля канала/чата аватар раскрывается в полный квадрат с затемнением снизу под название.
                </div>
                <div style={{ fontSize: 13, color: 'var(--tg-accent)', fontWeight: 600 }}>t.me/{handle}</div>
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
              {(['dark', 'tinted', 'light'] as TelegramTheme[]).map((theme) => (
                <div
                  key={theme}
                  className="tg-scope"
                  data-tg-theme={theme}
                  style={{
                    background: 'var(--tg-panel)',
                    border: '1px solid var(--tg-divider)',
                    borderRadius: 12,
                    padding: 16,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                  }}
                >
                  <span style={{ fontSize: 11.5, fontWeight: 700, textTransform: 'uppercase', color: 'var(--tg-text-muted)' }}>
                    Telegram {theme === 'dark' ? 'Night Blue (#17212B)' : theme === 'tinted' ? 'Web Dark (#212121)' : 'Light'}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: 14, flexWrap: 'wrap' }}>
                    {[120, 72, 54, 46, 42, 34, 24].map((px) => (
                      <div key={px} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5 }}>
                        {renderTgAvatar(activeAsset.src, px, true, true)}
                        <span style={{ fontFamily: 'var(--studio-mono)', fontSize: 10.5, color: 'var(--tg-text-muted)' }}>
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

import { Calendar, Download, Flame, Globe, Heart } from 'lucide-react'
import type { IconAsset, ModMetadata, PreviewSettings } from '../../types/playground'
import { CurseForgeIcon } from '../curseforge/CurseForgeIcon'
import { ModrinthAvatar } from '../modrinth/ModrinthAvatar'
import { AssetMedia } from '../shell/AssetMedia'

interface ComparePreviewProps {
  activeAsset: IconAsset
  assets: IconAsset[]
  metadata: ModMetadata
  settings: PreviewSettings
  onSelectAsset: (id: string) => void
}

const MODRINTH_LADDER = [100, 96, 64, 48, 40, 32, 20]
const CURSEFORGE_LADDER = [108, 72, 64, 48, 32]

export function ComparePreview({
  activeAsset,
  assets,
  metadata,
  settings,
  onSelectAsset,
}: ComparePreviewProps) {
  return (
    <div style={{ background: '#0e1116', padding: 22, display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* 5-Platform Quick Overview */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <h2 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#eceff4' }}>
            Кросс-платформенный обзор — все 5 площадок сразу
          </h2>
          <span style={{ fontSize: 12, color: '#8b95a7' }}>
            Сквиркл Modrinth, квадрат CurseForge и круги YouTube / Discord / Telegram
          </span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
            gap: 12,
          }}
        >
          <div className="mr-scope" data-mr-theme={settings.modrinthTheme} style={{ background: 'var(--mr-surface-3)', border: '1px solid var(--mr-surface-4)', borderRadius: 12, padding: 14, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--mr-brand)', textTransform: 'uppercase' }}>Modrinth · 80px</span>
            <ModrinthAvatar src={activeAsset.src} alt={metadata.title} size={80} asset={activeAsset} settings={settings} noShadow showOverlay hideSpecPill />
            <span style={{ fontFamily: 'var(--studio-mono)', fontSize: 10.5, color: 'var(--mr-text-secondary)' }}>r: 16/96 · contain</span>
          </div>

          <div className="cf-scope" data-cf-theme={settings.curseForgeTheme} style={{ background: 'var(--cf-surface)', border: '1px solid var(--cf-border)', borderRadius: 12, padding: 14, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--cf-accent)', textTransform: 'uppercase' }}>CurseForge · 80px</span>
            <CurseForgeIcon src={activeAsset.src} alt={metadata.title} size={80} radiusPx={0} asset={activeAsset} settings={settings} showOverlay hideSpecPill />
            <span style={{ fontFamily: 'var(--studio-mono)', fontSize: 10.5, color: 'var(--cf-text-muted)' }}>r: 0px · {settings.curseForgeFit}</span>
          </div>

          <div className="yt-scope" data-yt-theme={settings.youtubeTheme} style={{ background: 'var(--yt-bg)', border: '1px solid var(--yt-border)', borderRadius: 12, padding: 14, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#ff4d6a', textTransform: 'uppercase' }}>YouTube · 80 / 36px</span>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10 }}>
              <div className={`yt-avatar-circle${settings.showCheckerboard ? ' checkerboard-bg' : ''}`} style={{ width: 80, height: 80 }}>
                <AssetMedia src={activeAsset.src} alt={metadata.title} mediaType={activeAsset.mediaType} className="yt-media-cover" playing={settings.videoPlaying} playbackRate={settings.videoPlaybackRate} />
              </div>
              <div className={`yt-avatar-circle${settings.showCheckerboard ? ' checkerboard-bg' : ''}`} style={{ width: 36, height: 36 }}>
                <AssetMedia src={activeAsset.src} alt={metadata.title} mediaType={activeAsset.mediaType} className="yt-media-cover" playing={settings.videoPlaying} playbackRate={settings.videoPlaybackRate} />
              </div>
            </div>
            <span style={{ fontFamily: 'var(--studio-mono)', fontSize: 10.5, color: 'var(--yt-text-secondary)' }}>circle 50% · cover</span>
          </div>

          <div className="dc-scope" data-dc-theme={settings.discordTheme} style={{ background: 'var(--dc-chat)', border: '1px solid var(--dc-border)', borderRadius: 12, padding: 14, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#8ea1ff', textTransform: 'uppercase' }}>Discord · 80 / 40px</span>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10 }}>
              <div className="dc-avatar-wrap" style={{ width: 80, height: 80 }}>
                <div className={`dc-avatar-circle${settings.showCheckerboard ? ' checkerboard-bg' : ''}`}>
                  <AssetMedia src={activeAsset.src} alt={metadata.author} mediaType={activeAsset.mediaType} className="dc-avatar-media" playing={settings.videoPlaying} playbackRate={settings.videoPlaybackRate} />
                </div>
                <span className={`dc-status-dot status-${settings.discordStatus}`} style={{ width: 16, height: 16, border: '4px solid var(--dc-chat)' }} />
              </div>
              <div className="dc-avatar-wrap" style={{ width: 40, height: 40 }}>
                <div className={`dc-avatar-circle${settings.showCheckerboard ? ' checkerboard-bg' : ''}`}>
                  <AssetMedia src={activeAsset.src} alt={metadata.author} mediaType={activeAsset.mediaType} className="dc-avatar-media" playing={settings.videoPlaying} playbackRate={settings.videoPlaybackRate} />
                </div>
              </div>
            </div>
            <span style={{ fontFamily: 'var(--studio-mono)', fontSize: 10.5, color: 'var(--dc-text-muted)' }}>circle 50% + status</span>
          </div>

          <div className="tg-scope" data-tg-theme={settings.telegramTheme} style={{ background: 'var(--tg-panel)', border: '1px solid var(--tg-divider)', borderRadius: 12, padding: 14, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--tg-accent)', textTransform: 'uppercase' }}>Telegram · 72 / 54px</span>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10 }}>
              <div className={`tg-avatar-circle${settings.showCheckerboard ? ' checkerboard-bg' : ''}`} style={{ width: 72, height: 72 }}>
                <AssetMedia src={activeAsset.src} alt={metadata.title} mediaType={activeAsset.mediaType} className="tg-avatar-media" playing={settings.videoPlaying} playbackRate={settings.videoPlaybackRate} />
              </div>
              <div className={`tg-avatar-circle${settings.showCheckerboard ? ' checkerboard-bg' : ''}`} style={{ width: 54, height: 54 }}>
                <AssetMedia src={activeAsset.src} alt={metadata.title} mediaType={activeAsset.mediaType} className="tg-avatar-media" playing={settings.videoPlaying} playbackRate={settings.videoPlaybackRate} />
              </div>
            </div>
            <span style={{ fontFamily: 'var(--studio-mono)', fontSize: 10.5, color: 'var(--tg-text-muted)' }}>circle 50% · cover</span>
          </div>
        </div>
      </section>

      {/* Header Row: Modrinth vs CurseForge Project Headers */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <h2 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#eceff4' }}>
            Список модов — Modrinth (100px, r:16.7px) vs CurseForge (108px, r:0px)
          </h2>
          <span style={{ fontSize: 12, color: '#8b95a7' }}>
            Сразу видно разницу скругления углов, отступов и контраста на карточках
          </span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))',
            gap: 14,
          }}
        >
          {/* Modrinth List Card */}
          <div
            className="mr-scope"
            data-mr-theme={settings.modrinthTheme}
            style={{
              background: 'var(--mr-bg)',
              padding: 16,
              borderRadius: 12,
              border: '1px solid rgba(255,255,255,0.08)',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--mr-brand)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Modrinth · {settings.modrinthTheme}
              </span>
              <span style={{ fontFamily: 'var(--studio-mono)', fontSize: 11, color: 'var(--mr-text-secondary)' }}>
                100×100 · r:16.7px · contain
              </span>
            </div>

            <article className="mr-card-surface mr-card-list" style={{ margin: 0 }}>
              <div className="mr-card-list__icon">
                <ModrinthAvatar
                  src={activeAsset.src}
                  alt={metadata.title}
                  size={100}
                  asset={activeAsset}
                  settings={settings}
                  noShadow
                  showOverlay
                />
              </div>
              <div className="mr-card-list__info">
                <div className="mr-card-title-row">
                  <h3 className="mr-card-title" style={{ fontSize: 18 }}>
                    {metadata.title}
                  </h3>
                  <span className="mr-card-author">by {metadata.author}</span>
                </div>
                <p className="mr-card-summary" style={{ fontSize: 13 }}>
                  {metadata.summary}
                </p>
              </div>
              <div className="mr-card-list__stats">
                <div className="mr-stat-row" style={{ fontSize: 12.5 }}>
                  <span className="mr-stat-item">
                    <Download size={13} /> {metadata.downloads}
                  </span>
                  <span className="mr-stat-item">
                    <Heart size={13} /> {metadata.followers}
                  </span>
                </div>
              </div>
              <div className="mr-card-list__tags">
                <span className="mr-tag is-env">
                  <Globe size={11} /> {metadata.environment}
                </span>
                {metadata.categories.slice(0, 2).map((c) => (
                  <span key={c} className="mr-tag">
                    {c}
                  </span>
                ))}
              </div>
            </article>
          </div>

          {/* CurseForge List Card */}
          <div
            className="cf-scope"
            data-cf-theme={settings.curseForgeTheme}
            style={{
              background: 'var(--cf-bg)',
              padding: 16,
              borderRadius: 12,
              border: '1px solid rgba(255,255,255,0.08)',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--cf-accent)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                CurseForge · {settings.curseForgeTheme}
              </span>
              <span style={{ fontFamily: 'var(--studio-mono)', fontSize: 11, color: 'var(--cf-text-muted)' }}>
                108×108 · r:0px · {settings.curseForgeFit}
              </span>
            </div>

            <article className="cf-card-list" style={{ margin: 0 }}>
              <CurseForgeIcon
                src={activeAsset.src}
                alt={metadata.title}
                size={108}
                radiusPx={0}
                asset={activeAsset}
                settings={settings}
                showOverlay
              />
              <div className="cf-card-list-body">
                <div className="cf-card-title-row">
                  <h3 className="cf-card-title" style={{ fontSize: 17 }}>
                    {metadata.title}
                  </h3>
                  <span className="cf-card-author">
                    By <strong>{metadata.author}</strong>
                  </span>
                </div>
                <p className="cf-card-summary" style={{ fontSize: 13 }}>
                  {metadata.summary}
                </p>
                <div className="cf-meta-strip">
                  <span className="cf-meta-item">
                    <Download size={12} /> {metadata.downloads}
                  </span>
                  <span className="cf-meta-item">
                    <Calendar size={12} /> {metadata.updatedLabel}
                  </span>
                </div>
                <div className="cf-pill-row">
                  {metadata.loaders.map((l) => (
                    <span key={l} className="cf-pill">
                      {l}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Project Page Headers Side by Side */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h2 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#eceff4' }}>
          Шапка страницы мода — Modrinth (96px) vs CurseForge (72px)
        </h2>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))',
            gap: 14,
          }}
        >
          <div
            className="mr-scope"
            data-mr-theme={settings.modrinthTheme}
            style={{
              background: 'var(--mr-bg)',
              padding: 16,
              borderRadius: 12,
              border: '1px solid rgba(255,255,255,0.08)',
            }}
          >
            <div className="mr-project-header" style={{ borderBottom: 'none', paddingBottom: 0 }}>
              <div className="mr-project-header-main">
                <ModrinthAvatar
                  src={activeAsset.src}
                  alt={metadata.title}
                  size={96}
                  asset={activeAsset}
                  settings={settings}
                  showOverlay
                />
                <div className="mr-project-header-info">
                  <h3 className="mr-project-h1" style={{ fontSize: 21 }}>
                    {metadata.title}
                  </h3>
                  <p className="mr-project-desc" style={{ fontSize: 13 }}>
                    {metadata.summary}
                  </p>
                </div>
              </div>
              <button type="button" className="mr-btn-primary" style={{ padding: '7px 13px', fontSize: 13 }}>
                <Download size={14} /> Download
              </button>
            </div>
          </div>

          <div
            className="cf-scope"
            data-cf-theme={settings.curseForgeTheme}
            style={{
              background: 'var(--cf-bg)',
              padding: 16,
              borderRadius: 12,
              border: '1px solid rgba(255,255,255,0.08)',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <div className="cf-project-header" style={{ width: '100%' }}>
              <div className="cf-project-header-left">
                <CurseForgeIcon
                  src={activeAsset.src}
                  alt={metadata.title}
                  size={72}
                  radiusPx={2}
                  asset={activeAsset}
                  settings={settings}
                  showOverlay
                />
                <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <h3 className="cf-project-h1" style={{ fontSize: 20 }}>
                    {metadata.title}
                  </h3>
                  <span className="cf-card-author">
                    By <strong>{metadata.author}</strong> · {metadata.downloads}
                  </span>
                </div>
              </div>
              <button type="button" className="cf-btn-orange" style={{ padding: '7px 12px', fontSize: 12.5 }}>
                <Flame size={14} /> Install
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Size Legibility Ladder */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h2 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#eceff4' }}>
          Шкала читаемости — все официальные размеры
        </h2>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))',
            gap: 14,
          }}
        >
          <div
            className="mr-scope"
            data-mr-theme={settings.modrinthTheme}
            style={{
              background: 'var(--mr-surface-3)',
              border: '1px solid var(--mr-surface-4)',
              borderRadius: 12,
              padding: 16,
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--mr-brand)' }}>
              Modrinth (100 → 20px, radius = 16/96)
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: 16 }}>
              {MODRINTH_LADDER.map((px) => (
                <div key={px} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                  <ModrinthAvatar
                    src={activeAsset.src}
                    alt={metadata.title}
                    size={px}
                    asset={activeAsset}
                    settings={settings}
                    noShadow={px === 100 || px === 64 || px === 20}
                    showOverlay
                    hideSpecPill
                  />
                  <span style={{ fontFamily: 'var(--studio-mono)', fontSize: 10.5, color: 'var(--mr-text-secondary)' }}>
                    {px}px
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div
            className="cf-scope"
            data-cf-theme={settings.curseForgeTheme}
            style={{
              background: 'var(--cf-surface)',
              border: '1px solid var(--cf-border)',
              borderRadius: 12,
              padding: 16,
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--cf-accent)' }}>
              CurseForge (108 → 32px, radius = 0–2px)
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: 16 }}>
              {CURSEFORGE_LADDER.map((px) => (
                <div key={px} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                  <CurseForgeIcon
                    src={activeAsset.src}
                    alt={metadata.title}
                    size={px}
                    radiusPx={px >= 100 ? 0 : 2}
                    asset={activeAsset}
                    settings={settings}
                    showOverlay
                    hideSpecPill
                  />
                  <span style={{ fontFamily: 'var(--studio-mono)', fontSize: 10.5, color: 'var(--cf-text-muted)' }}>
                    {px}px
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Multi-variant A/B Tray Comparison */}
      {assets.length > 1 && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h2 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#eceff4' }}>
            A/B сравнение всех вариантов ({assets.length})
          </h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
              gap: 12,
            }}
          >
            {assets.map((asset, index) => {
              const isSelected = asset.id === activeAsset.id
              return (
                <div
                  key={asset.id}
                  onClick={() => onSelectAsset(asset.id)}
                  style={{
                    background: '#161a22',
                    border: isSelected ? '1.5px solid #1bd96a' : '1px solid rgba(255,255,255,0.08)',
                    borderRadius: 12,
                    padding: 12,
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: '#eceff4',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      #{index + 1} {asset.name}
                    </span>
                    <span style={{ fontFamily: 'var(--studio-mono)', fontSize: 10, color: '#8b95a7' }}>
                      {asset.diagnostics.width}×{asset.diagnostics.height}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', gap: 10 }}>
                    <div
                      className="mr-scope"
                      data-mr-theme={settings.modrinthTheme}
                      style={{
                        background: 'var(--mr-surface-3)',
                        padding: 10,
                        borderRadius: 10,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 5,
                      }}
                    >
                      <ModrinthAvatar
                        src={asset.src}
                        alt={asset.name}
                        size={72}
                        asset={asset}
                        settings={settings}
                        noShadow
                        showOverlay={false}
                      />
                      <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--mr-brand)' }}>Modrinth</span>
                    </div>

                    <div
                      className="cf-scope"
                      data-cf-theme={settings.curseForgeTheme}
                      style={{
                        background: 'var(--cf-surface)',
                        padding: 10,
                        borderRadius: 4,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 5,
                      }}
                    >
                      <CurseForgeIcon
                        src={asset.src}
                        alt={asset.name}
                        size={72}
                        radiusPx={0}
                        asset={asset}
                        settings={settings}
                        showOverlay={false}
                      />
                      <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--cf-accent)' }}>CurseForge</span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}

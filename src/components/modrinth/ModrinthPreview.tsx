import type { CSSProperties } from 'react'
import {
  Calendar,
  Download,
  ExternalLink,
  Flag,
  Globe,
  Heart,
  Search,
  SlidersHorizontal,
} from 'lucide-react'
import { NEIGHBOR_MODS } from '../../data/demoAssets'
import { MODRINTH_PRESETS } from '../../data/presets'
import type {
  IconAsset,
  ModMetadata,
  ModrinthTheme,
  PageView,
  PreviewSettings,
} from '../../types/playground'
import { ModrinthAvatar } from './ModrinthAvatar'

interface ModrinthPreviewProps {
  view: PageView
  activeAsset: IconAsset
  assets: IconAsset[]
  metadata: ModMetadata
  settings: PreviewSettings
  onSelectAsset: (id: string) => void
}

interface CardEntry {
  id: string
  title: string
  author: string
  summary: string
  downloads: string
  followers: string
  updatedLabel: string
  loaders: string[]
  categories: string[]
  environment: string
  iconSrc: string
  color: string
  isUser: boolean
  asset?: IconAsset
  variantBadge?: string
}

const ALL_MODRINTH_THEMES: { id: ModrinthTheme; label: string }[] = [
  { id: 'dark', label: 'Dark' },
  { id: 'light', label: 'Light' },
  { id: 'oled', label: 'OLED' },
  { id: 'retro', label: 'Retro' },
]

export function ModrinthPreview({
  view,
  activeAsset,
  assets,
  metadata,
  settings,
  onSelectAsset,
}: ModrinthPreviewProps) {
  const buildFeedEntries = (): CardEntry[] => {
    const userCards: CardEntry[] = settings.compareAllUploadedInList
      ? assets.map((asset, index) => ({
          id: `user-${asset.id}`,
          title: assets.length > 1 ? `${metadata.title} — ${asset.name}` : metadata.title,
          author: metadata.author,
          summary: metadata.summary,
          downloads: metadata.downloads,
          followers: metadata.followers,
          updatedLabel: metadata.updatedLabel,
          loaders: metadata.loaders,
          categories: metadata.categories,
          environment: metadata.environment,
          iconSrc: asset.src,
          color: asset.diagnostics.dominantColor,
          isUser: true,
          asset,
          variantBadge: `#${index + 1}${asset.id === activeAsset.id ? ' · активная' : ''}`,
        }))
      : [
          {
            id: `user-${activeAsset.id}`,
            title: metadata.title,
            author: metadata.author,
            summary: metadata.summary,
            downloads: metadata.downloads,
            followers: metadata.followers,
            updatedLabel: metadata.updatedLabel,
            loaders: metadata.loaders,
            categories: metadata.categories,
            environment: metadata.environment,
            iconSrc: activeAsset.src,
            color: activeAsset.diagnostics.dominantColor,
            isUser: true,
            asset: activeAsset,
            variantBadge: 'Твоя иконка',
          },
        ]

    const neighbors: CardEntry[] = NEIGHBOR_MODS.map((m) => ({
      id: m.id,
      title: m.title,
      author: m.author,
      summary: m.summary,
      downloads: m.downloads,
      followers: m.followers,
      updatedLabel: m.updatedLabel,
      loaders: m.loaders,
      categories: m.categories,
      environment: m.environment,
      iconSrc: m.iconSrc,
      color: m.color,
      isUser: false,
    }))

    if (settings.compareAllUploadedInList) {
      return [...userCards, ...neighbors.slice(0, 3)]
    }

    const insertAt = Math.min(settings.userCardPosition, neighbors.length)
    const combined = [...neighbors]
    combined.splice(insertAt, 0, ...userCards)
    return combined
  }

  const entries = buildFeedEntries()

  return (
    <div className="mr-scope" data-mr-theme={settings.modrinthTheme}>
      <div className="mr-page">
        {/* Minimalist Modrinth Header */}
        <header className="mr-navbar">
          <div className="mr-nav-left">
            <div className="mr-logo">
              <span className="mr-logo-dot">M</span>
              <span>Modrinth</span>
            </div>
            <nav className="mr-nav-links" aria-label="Modrinth sections">
              <span className={view === 'list' || view === 'grid' ? 'active' : ''}>Discover</span>
              <span className={view === 'project' ? 'active' : ''}>Project</span>
              <span className={view === 'presets' ? 'active' : ''}>Presets</span>
            </nav>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 12, color: 'var(--mr-text-secondary)' }}>
              Theme: <strong style={{ color: 'var(--mr-text-contrast)' }}>{settings.modrinthTheme}</strong>
            </span>
          </div>
        </header>

        <div className="mr-content-wrap">
          {view === 'list' && (
            <>
              <div className="mr-search-toolbar">
                <div className="mr-search-input-mock">
                  <Search size={15} />
                  <span>Search mods...</span>
                </div>
                <div className="mr-toolbar-chip">
                  <SlidersHorizontal size={14} />
                  <span>Sort: Relevance</span>
                </div>
                <div className="mr-toolbar-chip">
                  <span>View: List (100px / 64px &lt;850px)</span>
                </div>
              </div>

              <div className="mr-list-stack">
                {entries.map((entry) => (
                  <div
                    key={entry.id}
                    className="mr-project-card-container"
                    onClick={() => entry.asset && onSelectAsset(entry.asset.id)}
                    style={{ cursor: entry.asset ? 'pointer' : 'default' }}
                  >
                    <article
                      className={`mr-card-surface mr-card-list${entry.isUser ? ' is-user-highlight' : ''}`}
                    >
                      <div className="mr-card-list__icon">
                        <ModrinthAvatar
                          src={entry.iconSrc}
                          alt={entry.title}
                          size={settings.viewport === 'desktop' ? 100 : 64}
                          asset={entry.asset}
                          settings={settings}
                          noShadow
                          responsiveCard
                          showOverlay={entry.isUser}
                        />
                      </div>

                      <div className="mr-card-list__info">
                        <div className="mr-card-title-row">
                          <h3 className="mr-card-title">{entry.title}</h3>
                          <span className="mr-card-author">by {entry.author}</span>
                          {entry.variantBadge && (
                            <span className="mr-you-badge">{entry.variantBadge}</span>
                          )}
                        </div>
                        <p className="mr-card-summary">{entry.summary}</p>
                      </div>

                      <div className="mr-card-list__stats">
                        <div className="mr-stat-row">
                          <span className="mr-stat-item">
                            <Download size={14} /> {entry.downloads}
                          </span>
                          <span className="mr-stat-item">
                            <Heart size={14} /> {entry.followers}
                          </span>
                        </div>
                        <span className="mr-date-item">
                          <Calendar size={13} /> Updated {entry.updatedLabel}
                        </span>
                      </div>

                      <div className="mr-card-list__tags">
                        <span className="mr-tag is-env">
                          <Globe size={12} /> {entry.environment}
                        </span>
                        {entry.categories.map((cat) => (
                          <span key={cat} className="mr-tag">
                            {cat}
                          </span>
                        ))}
                        {entry.loaders.map((loader) => (
                          <span
                            key={loader}
                            className="mr-tag is-loader"
                            data-loader={loader}
                          >
                            {loader}
                          </span>
                        ))}
                      </div>
                    </article>
                  </div>
                ))}
              </div>
            </>
          )}

          {view === 'grid' && (
            <>
              <div className="mr-search-toolbar">
                <div className="mr-search-input-mock">
                  <Search size={15} />
                  <span>Search mods...</span>
                </div>
                <div className="mr-toolbar-chip">
                  <span>View: Grid (64px in &lt;850px card container)</span>
                </div>
              </div>

              <div className="mr-grid-list">
                {entries.map((entry) => (
                  <div
                    key={entry.id}
                    className="mr-project-card-container"
                    onClick={() => entry.asset && onSelectAsset(entry.asset.id)}
                    style={{ cursor: entry.asset ? 'pointer' : 'default' }}
                  >
                    <article
                      className={`mr-card-surface mr-card-grid${entry.isUser ? ' is-user-highlight' : ''}`}
                    >
                      <div
                        className="mr-card-grid-banner"
                        style={{ '--mr-project-color': entry.color } as CSSProperties}
                      />
                      <div className="mr-card-grid-body">
                        <div className="mr-card-grid-top">
                          <ModrinthAvatar
                            src={entry.iconSrc}
                            alt={entry.title}
                            size={64}
                            asset={entry.asset}
                            settings={settings}
                            noShadow
                            showOverlay={entry.isUser}
                          />
                          <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
                            <div className="mr-card-title-row">
                              <h3 className="mr-card-title" style={{ fontSize: 17 }}>
                                {entry.title}
                              </h3>
                              {entry.variantBadge && (
                                <span className="mr-you-badge">{entry.variantBadge}</span>
                              )}
                            </div>
                            <span className="mr-card-author">by {entry.author}</span>
                            <p className="mr-card-summary" style={{ fontSize: 13 }}>
                              {entry.summary}
                            </p>
                          </div>
                        </div>

                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                          {entry.categories.slice(0, 3).map((cat) => (
                            <span key={cat} className="mr-tag">
                              {cat}
                            </span>
                          ))}
                          {entry.loaders.map((loader) => (
                            <span key={loader} className="mr-tag is-loader" data-loader={loader}>
                              {loader}
                            </span>
                          ))}
                        </div>

                        <div className="mr-card-grid-footer">
                          <div className="mr-stat-row" style={{ fontSize: 12.5 }}>
                            <span className="mr-stat-item">
                              <Download size={13} /> {entry.downloads}
                            </span>
                            <span className="mr-stat-item">
                              <Heart size={13} /> {entry.followers}
                            </span>
                          </div>
                          <span className="mr-date-item" style={{ fontSize: 11.5 }}>
                            {entry.updatedLabel}
                          </span>
                        </div>
                      </div>
                    </article>
                  </div>
                ))}
              </div>
            </>
          )}

          {view === 'project' && (
            <>
              <section className="mr-project-header">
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
                    <h1 className="mr-project-h1">{metadata.title}</h1>
                    <p className="mr-project-desc">{metadata.summary}</p>
                    <div className="mr-project-meta">
                      <span className="mr-stat-item" style={{ color: 'var(--mr-text-contrast)', fontWeight: 700 }}>
                        <Download size={15} /> {metadata.downloads}
                        <span style={{ fontWeight: 400, color: 'var(--mr-text-secondary)' }}>downloads</span>
                      </span>
                      <span className="mr-stat-item" style={{ color: 'var(--mr-text-contrast)', fontWeight: 700 }}>
                        <Heart size={15} /> {metadata.followers}
                        <span style={{ fontWeight: 400, color: 'var(--mr-text-secondary)' }}>followers</span>
                      </span>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                        {metadata.categories.map((cat) => (
                          <span key={cat} className="mr-tag">
                            {cat}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mr-project-actions">
                  <button type="button" className="mr-btn-primary">
                    <Download size={16} /> Download
                  </button>
                  <button type="button" className="mr-btn-secondary" title="Follow">
                    <Heart size={15} />
                  </button>
                  <button type="button" className="mr-btn-secondary" title="Report">
                    <Flag size={15} />
                  </button>
                </div>
              </section>

              <div className="mr-project-tabs">
                <span className="mr-tab-pill active">Description</span>
                <span className="mr-tab-pill">Gallery</span>
                <span className="mr-tab-pill">Changelog</span>
                <span className="mr-tab-pill">Versions</span>
              </div>

              <div className="mr-project-body">
                <div className="mr-panel-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--mr-text-contrast)' }}>
                    Контекст страницы проекта
                  </div>
                  <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.6 }}>
                    В шапке Modrinth иконка отображается в размере <strong>96×96px</strong> со скруглением{' '}
                    <strong>16px</strong> (<code>16/96</code>), внутренней обводкой <code>1px solid var(--color-avatar-outline)</code>{' '}
                    и тенью <code>--shadow-card</code>.
                  </p>

                  {/* Mini Modrinth App / Dependency / Breadcrumb preview inside body */}
                  <div style={{ borderTop: '1px solid var(--mr-divider)', paddingTop: 14 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--mr-text-secondary)', marginBottom: 10 }}>
                      Как иконка выглядит в Modrinth App, зависимостях и быстром поиске:
                    </div>
                    <div className="mr-compact-list">
                      <div className="mr-compact-row">
                        <ModrinthAvatar
                          src={activeAsset.src}
                          alt={metadata.title}
                          size={48}
                          asset={activeAsset}
                          settings={settings}
                          showOverlay
                        />
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--mr-text-contrast)' }}>
                            {metadata.title}
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--mr-text-secondary)' }}>
                            Modrinth App · Installed Mod Row (sm · 48px)
                          </div>
                        </div>
                        <span className="mr-tag">v1.4.2</span>
                      </div>

                      <div className="mr-compact-row">
                        <ModrinthAvatar
                          src={activeAsset.src}
                          alt={metadata.title}
                          size={40}
                          asset={activeAsset}
                          settings={settings}
                          showOverlay
                        />
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ fontWeight: 600, fontSize: 13.5, color: 'var(--mr-text-contrast)' }}>
                            {metadata.title}
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--mr-text-secondary)' }}>
                            Quick Search / Dependency Card (xs · 40px)
                          </div>
                        </div>
                        <ExternalLink size={14} />
                      </div>

                      <div className="mr-compact-row">
                        <ModrinthAvatar
                          src={activeAsset.src}
                          alt={metadata.title}
                          size={32}
                          asset={activeAsset}
                          settings={settings}
                          showOverlay
                        />
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--mr-text-contrast)' }}>
                            {metadata.title}
                          </div>
                          <div style={{ fontSize: 11.5, color: 'var(--mr-text-secondary)' }}>
                            Default Avatar Row / Notification (2rem · 32px)
                          </div>
                        </div>
                        <ModrinthAvatar
                          src={activeAsset.src}
                          alt={metadata.title}
                          size={20}
                          asset={activeAsset}
                          settings={settings}
                          noShadow
                          showOverlay
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Minimalist Modrinth Sidebar */}
                <aside style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div className="mr-panel-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--mr-text-contrast)' }}>
                      Compatibility
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      <span className="mr-tag">1.21.4</span>
                      <span className="mr-tag">1.21.1</span>
                      <span className="mr-tag">1.20.4</span>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {metadata.loaders.map((l) => (
                        <span key={l} className="mr-tag is-loader" data-loader={l}>
                          {l}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mr-panel-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--mr-text-contrast)' }}>
                      Details
                    </div>
                    <div style={{ fontSize: 12.5, display: 'flex', justifyContent: 'space-between' }}>
                      <span>Environment</span>
                      <strong style={{ color: 'var(--mr-text-contrast)' }}>{metadata.environment}</strong>
                    </div>
                    <div style={{ fontSize: 12.5, display: 'flex', justifyContent: 'space-between' }}>
                      <span>Author</span>
                      <strong style={{ color: 'var(--mr-text-contrast)' }}>{metadata.author}</strong>
                    </div>
                    <div style={{ fontSize: 12.5, display: 'flex', justifyContent: 'space-between' }}>
                      <span>Updated</span>
                      <strong style={{ color: 'var(--mr-text-contrast)' }}>{metadata.updatedLabel}</strong>
                    </div>
                  </div>
                </aside>
              </div>
            </>
          )}

          {view === 'presets' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {/* All Modrinth Themes side-by-side */}
              <div className="mr-panel-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--mr-text-contrast)' }}>
                  Проверка контраста во всех 4 темах Modrinth (96px и 48px)
                </div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                    gap: 10,
                  }}
                >
                  {ALL_MODRINTH_THEMES.map((t) => (
                    <div
                      key={t.id}
                      className="mr-scope"
                      data-mr-theme={t.id}
                      style={{
                        background: 'var(--mr-surface-3)',
                        border: '1px solid var(--mr-surface-4)',
                        borderRadius: 12,
                        padding: 14,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 10,
                      }}
                    >
                      <span
                        style={{
                          fontSize: 11.5,
                          fontWeight: 700,
                          color: 'var(--mr-text-secondary)',
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em',
                        }}
                      >
                        {t.label}
                      </span>
                      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12 }}>
                        <ModrinthAvatar
                          src={activeAsset.src}
                          alt={metadata.title}
                          size={72}
                          asset={activeAsset}
                          settings={settings}
                          showOverlay
                        />
                        <ModrinthAvatar
                          src={activeAsset.src}
                          alt={metadata.title}
                          size={40}
                          asset={activeAsset}
                          settings={settings}
                          showOverlay
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Complete Modrinth Preset Size Matrix */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                  gap: 12,
                }}
              >
                {MODRINTH_PRESETS.map((preset) => (
                  <div
                    key={preset.id}
                    className="mr-panel-card"
                    style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                      <div>
                        <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--mr-text-contrast)' }}>
                          {preset.name}
                        </div>
                        <div style={{ fontSize: 11.5, color: 'var(--mr-text-secondary)', marginTop: 2 }}>
                          {preset.context}
                        </div>
                      </div>
                      <span
                        style={{
                          fontFamily: 'var(--studio-mono)',
                          fontSize: 11,
                          fontWeight: 700,
                          padding: '2px 6px',
                          borderRadius: 6,
                          background: 'var(--mr-surface-4)',
                          color: 'var(--mr-brand)',
                          flexShrink: 0,
                        }}
                      >
                        {preset.sizePx}px
                      </span>
                    </div>

                    <div
                      style={{
                        minHeight: 116,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: 'var(--mr-surface-2)',
                        borderRadius: 10,
                        border: '1px solid var(--mr-surface-4)',
                        padding: 16,
                      }}
                    >
                      <ModrinthAvatar
                        src={activeAsset.src}
                        alt={metadata.title}
                        size={preset.sizePx}
                        asset={activeAsset}
                        settings={settings}
                        noShadow={!preset.hasShadow}
                        showOverlay
                      />
                    </div>

                    <div
                      style={{
                        fontFamily: 'var(--studio-mono)',
                        fontSize: 11,
                        color: 'var(--mr-text-secondary)',
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '4px 10px',
                      }}
                    >
                      <span>radius: {preset.radiusPxLabel}</span>
                      <span>fit: {preset.objectFit}</span>
                      <span>shadow: {preset.hasShadow ? 'yes' : 'no'}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

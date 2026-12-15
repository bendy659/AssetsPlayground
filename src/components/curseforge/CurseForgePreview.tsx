import {
  Calendar,
  Download,
  Flame,
  HardDrive,
  Search,
  SlidersHorizontal,
  Tag,
} from 'lucide-react'
import { NEIGHBOR_MODS } from '../../data/demoAssets'
import { CURSEFORGE_PRESETS } from '../../data/presets'
import type {
  CurseForgeTheme,
  IconAsset,
  ModMetadata,
  PageView,
  PreviewSettings,
} from '../../types/playground'
import { CurseForgeIcon } from './CurseForgeIcon'

interface CurseForgePreviewProps {
  view: PageView
  activeAsset: IconAsset
  assets: IconAsset[]
  metadata: ModMetadata
  settings: PreviewSettings
  onSelectAsset: (id: string) => void
}

interface CfCardEntry {
  id: string
  title: string
  author: string
  summary: string
  downloads: string
  updatedLabel: string
  loaders: string[]
  categories: string[]
  fileSizeLabel: string
  mcVersion: string
  iconSrc: string
  isUser: boolean
  asset?: IconAsset
  variantBadge?: string
}

const ALL_CF_THEMES: { id: CurseForgeTheme; label: string }[] = [
  { id: 'dark', label: 'Web Dark (#0D0D0D)' },
  { id: 'app-dark', label: 'CF App Dark' },
  { id: 'light', label: 'Light Contrast' },
]

export function CurseForgePreview({
  view,
  activeAsset,
  assets,
  metadata,
  settings,
  onSelectAsset,
}: CurseForgePreviewProps) {
  const buildFeedEntries = (): CfCardEntry[] => {
    const userCards: CfCardEntry[] = settings.compareAllUploadedInList
      ? assets.map((asset, index) => ({
          id: `user-${asset.id}`,
          title: assets.length > 1 ? `${metadata.title} — ${asset.name}` : metadata.title,
          author: metadata.author,
          summary: metadata.summary,
          downloads: metadata.downloads,
          updatedLabel: metadata.updatedLabel,
          loaders: metadata.loaders,
          categories: metadata.categories,
          fileSizeLabel: '3.4 MB',
          mcVersion: '1.21.4',
          iconSrc: asset.src,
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
            updatedLabel: metadata.updatedLabel,
            loaders: metadata.loaders,
            categories: metadata.categories,
            fileSizeLabel: '3.4 MB',
            mcVersion: '1.21.4',
            iconSrc: activeAsset.src,
            isUser: true,
            asset: activeAsset,
            variantBadge: 'Твоя иконка',
          },
        ]

    const neighbors: CfCardEntry[] = NEIGHBOR_MODS.map((m) => ({
      id: m.id,
      title: m.title,
      author: m.author,
      summary: m.summary,
      downloads: m.downloads,
      updatedLabel: m.updatedLabel,
      loaders: m.loaders,
      categories: m.categories,
      fileSizeLabel: m.fileSizeLabel,
      mcVersion: m.mcVersion,
      iconSrc: m.iconSrc,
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
    <div className="cf-scope" data-cf-theme={settings.curseForgeTheme}>
      <div className="cf-page">
        {/* Minimalist CurseForge Header */}
        <header className="cf-navbar">
          <div className="cf-nav-left">
            <div className="cf-logo">
              <span className="cf-logo-mark">
                <Flame size={14} />
              </span>
              <span>CurseForge</span>
            </div>
            <nav className="cf-nav-links" aria-label="CurseForge sections">
              <span className={view === 'list' || view === 'grid' ? 'active' : ''}>Minecraft Mods</span>
              <span className={view === 'project' ? 'active' : ''}>Project Page</span>
              <span className={view === 'presets' ? 'active' : ''}>Presets</span>
            </nav>
          </div>
          <span style={{ fontSize: 12, color: 'var(--cf-text-muted)' }}>
            Theme: <strong style={{ color: 'var(--cf-text-primary)' }}>{settings.curseForgeTheme}</strong>
          </span>
        </header>

        <div className="cf-content-wrap">
          {view === 'list' && (
            <>
              <div className="cf-search-toolbar">
                <div className="cf-search-input-mock">
                  <Search size={15} />
                  <span>Search for Minecraft mods...</span>
                </div>
                <div className="cf-toolbar-chip">
                  <SlidersHorizontal size={14} />
                  <span>Sort by: Popularity</span>
                </div>
                <div className="cf-toolbar-chip">
                  <span>List View (108×108 sharp)</span>
                </div>
              </div>

              <div className="cf-list-stack">
                {entries.map((entry) => (
                  <div
                    key={entry.id}
                    className="cf-card-container"
                    onClick={() => entry.asset && onSelectAsset(entry.asset.id)}
                    style={{ cursor: entry.asset ? 'pointer' : 'default' }}
                  >
                    <article className={`cf-card-list${entry.isUser ? ' is-user-highlight' : ''}`}>
                      <CurseForgeIcon
                        src={entry.iconSrc}
                        alt={entry.title}
                        size={settings.viewport === 'mobile' ? 64 : 108}
                        radiusPx={settings.viewport === 'mobile' ? 2 : 0}
                        extraClassName="cf-card-list-art"
                        asset={entry.asset}
                        settings={settings}
                        showOverlay={entry.isUser}
                      />

                      <div className="cf-card-list-body">
                        <div className="cf-card-title-row">
                          <h3 className="cf-card-title">{entry.title}</h3>
                          <span className="cf-card-author">
                            By <strong>{entry.author}</strong>
                          </span>
                          {entry.variantBadge && (
                            <span className="cf-you-badge">{entry.variantBadge}</span>
                          )}
                        </div>

                        <p className="cf-card-summary">{entry.summary}</p>

                        <div className="cf-meta-strip">
                          <span className="cf-meta-item">
                            <Download size={12} /> {entry.downloads}
                          </span>
                          <span className="cf-meta-item">
                            <Calendar size={12} /> {entry.updatedLabel}
                          </span>
                          <span className="cf-meta-item">
                            <HardDrive size={12} /> {entry.fileSizeLabel}
                          </span>
                          <span className="cf-meta-item">
                            <Tag size={12} /> {entry.mcVersion}
                          </span>
                        </div>

                        <div className="cf-pill-row">
                          {entry.loaders.map((l) => (
                            <span key={l} className="cf-pill">
                              {l}
                            </span>
                          ))}
                          {entry.categories.map((cat) => (
                            <span key={cat} className="cf-pill">
                              {cat}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="cf-card-actions">
                        <button type="button" className="cf-btn-orange">
                          <Flame size={14} /> Install
                        </button>
                        <button type="button" className="cf-btn-ghost">
                          <Download size={13} /> Download
                        </button>
                      </div>
                    </article>
                  </div>
                ))}
              </div>
            </>
          )}

          {view === 'grid' && (
            <>
              <div className="cf-search-toolbar">
                <div className="cf-search-input-mock">
                  <Search size={15} />
                  <span>Search for Minecraft mods...</span>
                </div>
                <div className="cf-toolbar-chip">
                  <span>Grid View (1:1 full-bleed sharp tiles)</span>
                </div>
              </div>

              <div className="cf-grid-list">
                {entries.map((entry) => (
                  <article
                    key={entry.id}
                    className={`cf-card-grid${entry.isUser ? ' is-user-highlight' : ''}`}
                    onClick={() => entry.asset && onSelectAsset(entry.asset.id)}
                    style={{ cursor: entry.asset ? 'pointer' : 'default' }}
                  >
                    <div className="cf-card-grid-art-wrap">
                      <CurseForgeIcon
                        src={entry.iconSrc}
                        alt={entry.title}
                        fillSquare
                        radiusPx={0}
                        borderless
                        asset={entry.asset}
                        settings={settings}
                        showOverlay={entry.isUser}
                      />
                    </div>
                    <div className="cf-card-grid-body">
                      <div className="cf-card-title-row">
                        <h3 className="cf-card-title">{entry.title}</h3>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                        <span className="cf-card-author">
                          By <strong>{entry.author}</strong>
                        </span>
                        {entry.variantBadge && (
                          <span className="cf-you-badge">{entry.variantBadge}</span>
                        )}
                      </div>
                      <p className="cf-card-summary">{entry.summary}</p>
                      <div className="cf-meta-strip" style={{ marginTop: 'auto', paddingTop: 6 }}>
                        <span className="cf-meta-item">
                          <Download size={12} /> {entry.downloads}
                        </span>
                        <span className="cf-meta-item">{entry.mcVersion}</span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}

          {view === 'project' && (
            <>
              <section className="cf-project-header">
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
                  <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 5 }}>
                    <h1 className="cf-project-h1">{metadata.title}</h1>
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12, fontSize: 13 }}>
                      <span className="cf-card-author">
                        By <strong>{metadata.author}</strong>
                      </span>
                      <span className="cf-meta-item">
                        <Download size={13} /> {metadata.downloads} Downloads
                      </span>
                      <span className="cf-meta-item">
                        <Calendar size={13} /> Updated {metadata.updatedLabel}
                      </span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button type="button" className="cf-btn-orange">
                    <Flame size={15} /> Install with CurseForge App
                  </button>
                  <button type="button" className="cf-btn-ghost">
                    <Download size={14} /> Download
                  </button>
                </div>
              </section>

              <div className="cf-project-tabs">
                <span className="cf-project-tab active">Description</span>
                <span className="cf-project-tab">Comments</span>
                <span className="cf-project-tab">Files</span>
                <span className="cf-project-tab">Images</span>
                <span className="cf-project-tab">Relations</span>
              </div>

              <div className="cf-project-layout">
                <div className="cf-panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--cf-text-primary)' }}>
                    Контекст страницы CurseForge
                  </div>
                  <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.6 }}>
                    В отличие от Modrinth, CurseForge использует строгие углы (<strong>0px</strong> в карточках поиска
                    и <strong>2px</strong> в шапке/сайдбаре) и <code>object-fit: cover</code>. Минимальный размер загружаемой
                    иконки на CurseForge — <strong>400×400px</strong> (1:1).
                  </p>

                  <div style={{ borderTop: '1px solid var(--cf-border)', paddingTop: 14 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--cf-text-muted)', marginBottom: 10 }}>
                      Компактные пресеты (CurseForge App, установленные моды, быстрый поиск):
                    </div>
                    <div className="cf-related-list">
                      <div className="cf-related-row">
                        <CurseForgeIcon
                          src={activeAsset.src}
                          alt={metadata.title}
                          size={64}
                          radiusPx={2}
                          asset={activeAsset}
                          settings={settings}
                          showOverlay
                        />
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--cf-text-primary)' }}>
                            {metadata.title}
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--cf-text-muted)' }}>
                            CurseForge App · Installed Mod Card (64×64px)
                          </div>
                        </div>
                        <span className="cf-pill">Enabled</span>
                      </div>

                      <div className="cf-related-row">
                        <CurseForgeIcon
                          src={activeAsset.src}
                          alt={metadata.title}
                          size={48}
                          radiusPx={2}
                          asset={activeAsset}
                          settings={settings}
                          showOverlay
                        />
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--cf-text-primary)' }}>
                            {metadata.title}
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--cf-text-muted)' }}>
                            Relations / Dependency Row (48×48px)
                          </div>
                        </div>
                        <span className="cf-pill">Required</span>
                      </div>

                      <div className="cf-related-row">
                        <CurseForgeIcon
                          src={activeAsset.src}
                          alt={metadata.title}
                          size={32}
                          radiusPx={2}
                          asset={activeAsset}
                          settings={settings}
                          showOverlay
                        />
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--cf-text-primary)' }}>
                            {metadata.title}
                          </div>
                          <div style={{ fontSize: 11.5, color: 'var(--cf-text-muted)' }}>
                            Search Autocomplete Row (32×32px)
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Minimalist CurseForge Right Sidebar */}
                <aside style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div className="cf-panel" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--cf-text-primary)' }}>
                      About Project
                    </div>
                    <div style={{ fontSize: 12.5, display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--cf-text-muted)' }}>Game Versions</span>
                      <strong style={{ color: 'var(--cf-text-primary)' }}>1.21.4, 1.21.1</strong>
                    </div>
                    <div style={{ fontSize: 12.5, display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--cf-text-muted)' }}>Mod Loaders</span>
                      <strong style={{ color: 'var(--cf-text-primary)' }}>{metadata.loaders.join(', ')}</strong>
                    </div>
                    <div className="cf-pill-row">
                      {metadata.categories.map((c) => (
                        <span key={c} className="cf-pill">
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="cf-panel" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--cf-text-primary)' }}>
                      Related Projects (48px)
                    </div>
                    <div className="cf-related-list">
                      <div className="cf-related-row" style={{ borderLeft: '2px solid var(--cf-accent)' }}>
                        <CurseForgeIcon
                          src={activeAsset.src}
                          alt={metadata.title}
                          size={48}
                          radiusPx={2}
                          asset={activeAsset}
                          settings={settings}
                          showOverlay
                        />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--cf-text-primary)' }}>
                            {metadata.title}
                          </div>
                          <div style={{ fontSize: 11.5, color: 'var(--cf-text-muted)' }}>by {metadata.author}</div>
                        </div>
                      </div>
                      {NEIGHBOR_MODS.slice(0, 2).map((n) => (
                        <div key={n.id} className="cf-related-row">
                          <CurseForgeIcon
                            src={n.iconSrc}
                            alt={n.title}
                            size={48}
                            radiusPx={2}
                            settings={settings}
                            showOverlay={false}
                          />
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--cf-text-primary)' }}>
                              {n.title}
                            </div>
                            <div style={{ fontSize: 11.5, color: 'var(--cf-text-muted)' }}>by {n.author}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </aside>
              </div>
            </>
          )}

          {view === 'presets' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div className="cf-panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--cf-text-primary)' }}>
                  Проверка контраста на фонах CurseForge (108px и 48px)
                </div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: 10,
                  }}
                >
                  {ALL_CF_THEMES.map((t) => (
                    <div
                      key={t.id}
                      className="cf-scope"
                      data-cf-theme={t.id}
                      style={{
                        background: 'var(--cf-surface)',
                        border: '1px solid var(--cf-border)',
                        borderRadius: 2,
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
                          color: 'var(--cf-text-muted)',
                          textTransform: 'uppercase',
                          letterSpacing: '0.04em',
                        }}
                      >
                        {t.label}
                      </span>
                      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12 }}>
                        <CurseForgeIcon
                          src={activeAsset.src}
                          alt={metadata.title}
                          size={80}
                          radiusPx={0}
                          asset={activeAsset}
                          settings={settings}
                          showOverlay
                        />
                        <CurseForgeIcon
                          src={activeAsset.src}
                          alt={metadata.title}
                          size={48}
                          radiusPx={2}
                          asset={activeAsset}
                          settings={settings}
                          showOverlay
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                  gap: 12,
                }}
              >
                {CURSEFORGE_PRESETS.map((preset) => (
                  <div key={preset.id} className="cf-panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                      <div>
                        <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--cf-text-primary)' }}>
                          {preset.name}
                        </div>
                        <div style={{ fontSize: 11.5, color: 'var(--cf-text-muted)', marginTop: 2 }}>
                          {preset.context}
                        </div>
                      </div>
                      <span
                        style={{
                          fontFamily: 'var(--studio-mono)',
                          fontSize: 11,
                          fontWeight: 700,
                          padding: '2px 6px',
                          borderRadius: 2,
                          background: 'var(--cf-accent-soft)',
                          color: 'var(--cf-accent)',
                          flexShrink: 0,
                        }}
                      >
                        {preset.sizePx}px
                      </span>
                    </div>

                    <div
                      style={{
                        minHeight: preset.sizePx > 140 ? 236 : 124,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: 'var(--cf-bg)',
                        border: '1px solid var(--cf-border-subtle)',
                        padding: 14,
                      }}
                    >
                      <CurseForgeIcon
                        src={activeAsset.src}
                        alt={metadata.title}
                        size={preset.sizePx}
                        radiusPx={preset.radiusPxLabel === '0px' ? 0 : 2}
                        asset={activeAsset}
                        settings={settings}
                        showOverlay
                      />
                    </div>

                    <div
                      style={{
                        fontFamily: 'var(--studio-mono)',
                        fontSize: 11,
                        color: 'var(--cf-text-muted)',
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '4px 10px',
                      }}
                    >
                      <span>radius: {preset.radiusPxLabel}</span>
                      <span>fit: {settings.curseForgeFit}</span>
                      <span>border: 1px</span>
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

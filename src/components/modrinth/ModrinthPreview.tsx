import { useMemo, useState, type CSSProperties } from 'react'
import {
  ArrowLeft,
  Calendar,
  Check,
  Download,
  ExternalLink,
  Flag,
  Globe,
  Heart,
  LayoutGrid,
  LayoutList,
  Search,
  Share2,
  X,
} from 'lucide-react'
import { NEIGHBOR_MODS } from '../../data/demoAssets'
import type { AppTheme, MediaAsset, ModMetadata } from '../../types/playground'
import { AssetMedia } from '../shell/AssetMedia'
import { ModrinthAvatar } from './ModrinthAvatar'

interface ModrinthPreviewProps {
  theme: AppTheme
  activeIcon: MediaAsset
  activeBanner: MediaAsset | null
  allIcons: MediaAsset[]
  allBanners: MediaAsset[]
  metadata: ModMetadata
}

interface ProjectEntry {
  id: string
  title: string
  author: string
  summary: string
  downloads: string
  downloadsNum: number
  followers: string
  followersNum: number
  updatedLabel: string
  loaders: string[]
  categories: string[]
  environment: 'Client & server' | 'Client' | 'Server'
  iconSrc: string
  color: string
  isUser: boolean
  iconAsset?: MediaAsset
  bannerAsset?: MediaAsset | null
}

type ProjectTab = 'description' | 'gallery' | 'changelog' | 'versions'
type SortKey = 'relevance' | 'downloads' | 'followers' | 'updated'
type NavSection = 'Mods' | 'Resource Packs' | 'Modpacks' | 'Shaders'

const LOADERS = ['Fabric', 'NeoForge', 'Forge', 'Quilt']
const CATEGORIES = ['Adventure', 'Magic', 'Optimization', 'Technology', 'Worldgen', 'Equipment', 'Decoration', 'Utility']

function parseMetric(raw: string): number {
  const clean = raw.replace(/,/g, '').trim().toUpperCase()
  const num = parseFloat(clean)
  if (Number.isNaN(num)) return 0
  if (clean.endsWith('M')) return num * 1_000_000
  if (clean.endsWith('K')) return num * 1_000
  return num
}

export function ModrinthPreview({
  theme,
  activeIcon,
  activeBanner,
  allIcons,
  allBanners,
  metadata,
}: ModrinthPreviewProps) {
  const [navSection, setNavSection] = useState<NavSection>('Mods')
  const [viewLayout, setViewLayout] = useState<'list' | 'grid'>('list')
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null)
  const [projectTab, setProjectTab] = useState<ProjectTab>('description')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<SortKey>('relevance')
  const [selectedLoaders, setSelectedLoaders] = useState<string[]>([])
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [followedIds, setFollowedIds] = useState<Record<string, boolean>>({})
  const [toastText, setToastText] = useState<string | null>(null)
  const [lightboxMedia, setLightboxMedia] = useState<MediaAsset | null>(null)

  const triggerToast = (msg: string) => {
    setToastText(msg)
    window.setTimeout(() => {
      setToastText((curr) => (curr === msg ? null : curr))
    }, 2200)
  }

  const projects: ProjectEntry[] = useMemo(() => {
    const userProject: ProjectEntry = {
      id: 'user-project',
      title: metadata.title || 'Untitled Project',
      author: metadata.author || 'creator',
      summary: metadata.summary || 'No description provided.',
      downloads: metadata.downloads,
      downloadsNum: parseMetric(metadata.downloads),
      followers: metadata.followers,
      followersNum: parseMetric(metadata.followers),
      updatedLabel: metadata.updatedLabel,
      loaders: metadata.loaders,
      categories: metadata.categories,
      environment: metadata.environment,
      iconSrc: activeIcon.src,
      color: activeIcon.diagnostics.dominantColor,
      isUser: true,
      iconAsset: activeIcon,
      bannerAsset: activeBanner,
    }

    const neighbors: ProjectEntry[] = NEIGHBOR_MODS.map((m) => ({
      id: m.id,
      title: m.title,
      author: m.author,
      summary: m.summary,
      downloads: m.downloads,
      downloadsNum: parseMetric(m.downloads),
      followers: m.followers,
      followersNum: parseMetric(m.followers),
      updatedLabel: m.updatedLabel,
      loaders: m.loaders,
      categories: m.categories,
      environment: m.environment,
      iconSrc: m.iconSrc,
      color: m.color,
      isUser: false,
    }))

    return [neighbors[0], userProject, ...neighbors.slice(1)]
  }, [activeIcon, activeBanner, metadata])

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const list = projects.filter((p) => {
      if (q && !`${p.title} ${p.author} ${p.summary} ${p.categories.join(' ')}`.toLowerCase().includes(q)) {
        return false
      }
      if (selectedLoaders.length > 0 && !selectedLoaders.some((l) => p.loaders.includes(l))) {
        return false
      }
      if (selectedCategories.length > 0 && !selectedCategories.some((c) => p.categories.includes(c))) {
        return false
      }
      return true
    })

    if (sortBy === 'downloads') return [...list].sort((a, b) => b.downloadsNum - a.downloadsNum)
    if (sortBy === 'followers') return [...list].sort((a, b) => b.followersNum - a.followersNum)
    if (sortBy === 'updated') return [...list].sort((a, b) => (a.isUser ? -1 : b.isUser ? 1 : 0))
    return list
  }, [projects, searchQuery, selectedLoaders, selectedCategories, sortBy])

  const selectedProject = selectedProjectId
    ? projects.find((p) => p.id === selectedProjectId) ?? null
    : null

  const openProject = (id: string) => {
    setSelectedProjectId(id)
    setProjectTab('description')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const toggleFilter = (value: string, list: string[], setter: (next: string[]) => void) => {
    setter(list.includes(value) ? list.filter((x) => x !== value) : [...list, value])
  }

  const toggleFollow = (id: string) => {
    setFollowedIds((prev) => {
      const next = !prev[id]
      triggerToast(next ? 'Project added to followed list' : 'Removed from followed list')
      return { ...prev, [id]: next }
    })
  }

  return (
    <div className="mr-scope" data-mr-theme={theme}>
      <div className="mr-page mr-fullpage">
        {/* Authentic Modrinth Top Navbar */}
        <header className="mr-navbar">
          <div className="mr-navbar-inner">
            <div className="mr-nav-left">
              <button
                type="button"
                className="mr-logo mr-logo-btn"
                onClick={() => setSelectedProjectId(null)}
              >
                <span className="mr-logo-dot">M</span>
                <span>Modrinth</span>
              </button>

              <nav className="mr-nav-links" aria-label="Modrinth sections">
                {(['Mods', 'Resource Packs', 'Modpacks', 'Shaders'] as NavSection[]).map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    className={`mr-nav-link-btn${!selectedProject && navSection === sec ? ' active' : ''}`}
                    onClick={() => {
                      setNavSection(sec)
                      setSelectedProjectId(null)
                    }}
                  >
                    {sec}
                  </button>
                ))}
              </nav>
            </div>

            <div className="mr-nav-right">
              <button
                type="button"
                className="mr-nav-avatar-btn"
                onClick={() => openProject('user-project')}
                title={`${metadata.author} — открыть свой проект`}
              >
                <ModrinthAvatar
                  src={activeIcon.src}
                  alt={metadata.author}
                  size={32}
                  asset={activeIcon}
                  circle
                  noShadow
                />
              </button>
            </div>
          </div>
        </header>

        <div className="mr-main-container">
          {!selectedProject ? (
            /* DISCOVER / LIST PAGE */
            <div className="mr-discover-layout">
              {/* Left Filters Sidebar */}
              <aside className="mr-filter-sidebar" aria-label="Filters">
                <div className="mr-panel-card mr-filter-card">
                  <div className="mr-filter-group">
                    <div className="mr-filter-heading">Loaders</div>
                    <div className="mr-filter-list">
                      {LOADERS.map((loader) => {
                        const checked = selectedLoaders.includes(loader)
                        return (
                          <button
                            key={loader}
                            type="button"
                            className={`mr-filter-item${checked ? ' active' : ''}`}
                            onClick={() => toggleFilter(loader, selectedLoaders, setSelectedLoaders)}
                          >
                            <span className={`mr-filter-box${checked ? ' checked' : ''}`}>
                              {checked && <Check size={11} />}
                            </span>
                            <span>{loader}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div className="mr-filter-group">
                    <div className="mr-filter-heading">Categories</div>
                    <div className="mr-filter-list">
                      {CATEGORIES.map((cat) => {
                        const checked = selectedCategories.includes(cat)
                        return (
                          <button
                            key={cat}
                            type="button"
                            className={`mr-filter-item${checked ? ' active' : ''}`}
                            onClick={() => toggleFilter(cat, selectedCategories, setSelectedCategories)}
                          >
                            <span className={`mr-filter-box${checked ? ' checked' : ''}`}>
                              {checked && <Check size={11} />}
                            </span>
                            <span>{cat}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {(selectedLoaders.length > 0 || selectedCategories.length > 0 || searchQuery) && (
                    <button
                      type="button"
                      className="mr-btn-secondary"
                      style={{ width: '100%', justifyContent: 'center', fontSize: 12.5, padding: '7px 10px' }}
                      onClick={() => {
                        setSelectedLoaders([])
                        setSelectedCategories([])
                        setSearchQuery('')
                      }}
                    >
                      Clear filters
                    </button>
                  )}
                </div>
              </aside>

              {/* Main Search & Results Column */}
              <section className="mr-discover-main">
                <div className="mr-discover-title-row">
                  <h1>Discover {navSection.toLowerCase()}</h1>
                  <span className="mr-results-count">{filteredProjects.length} projects</span>
                </div>

                <div className="mr-search-toolbar">
                  <div className="mr-search-input-wrap">
                    <Search size={15} className="mr-search-icon" />
                    <input
                      type="text"
                      className="mr-search-input"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={`Search ${navSection.toLowerCase()}...`}
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        className="mr-search-clear"
                        onClick={() => setSearchQuery('')}
                        aria-label="Clear search"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>

                  <select
                    className="mr-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortKey)}
                    aria-label="Sort by"
                  >
                    <option value="relevance">Sort: Relevance</option>
                    <option value="downloads">Sort: Downloads</option>
                    <option value="followers">Sort: Followers</option>
                    <option value="updated">Sort: Recently updated</option>
                  </select>

                  <div className="mr-view-toggle" role="group" aria-label="View layout">
                    <button
                      type="button"
                      className={viewLayout === 'list' ? 'active' : ''}
                      onClick={() => setViewLayout('list')}
                      title="List view"
                    >
                      <LayoutList size={15} />
                    </button>
                    <button
                      type="button"
                      className={viewLayout === 'grid' ? 'active' : ''}
                      onClick={() => setViewLayout('grid')}
                      title="Grid view"
                    >
                      <LayoutGrid size={15} />
                    </button>
                  </div>
                </div>

                {filteredProjects.length === 0 ? (
                  <div className="mr-panel-card" style={{ textAlign: 'center', padding: 36 }}>
                    <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--mr-text-contrast)' }}>
                      No projects found
                    </div>
                    <p style={{ margin: '6px 0 0', fontSize: 13.5, color: 'var(--mr-text-secondary)' }}>
                      Try adjusting your search query or clearing active filters.
                    </p>
                  </div>
                ) : viewLayout === 'list' ? (
                  <div className="mr-list-stack">
                    {filteredProjects.map((entry) => (
                      <div
                        key={entry.id}
                        className="mr-project-card-container"
                        onClick={() => openProject(entry.id)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            openProject(entry.id)
                          }
                        }}
                      >
                        <article className="mr-card-surface mr-card-list mr-clickable-card">
                          <div className="mr-card-list__icon">
                            <ModrinthAvatar
                              src={entry.iconSrc}
                              alt={entry.title}
                              size={100}
                              asset={entry.iconAsset}
                              noShadow
                              responsiveCard
                            />
                          </div>

                          <div className="mr-card-list__info">
                            <div className="mr-card-title-row">
                              <h3 className="mr-card-title">{entry.title}</h3>
                              <span className="mr-card-author">by {entry.author}</span>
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
                              <span key={loader} className="mr-tag is-loader" data-loader={loader}>
                                {loader}
                              </span>
                            ))}
                          </div>
                        </article>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="mr-grid-list">
                    {filteredProjects.map((entry) => (
                      <div
                        key={entry.id}
                        className="mr-project-card-container"
                        onClick={() => openProject(entry.id)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            openProject(entry.id)
                          }
                        }}
                      >
                        <article className="mr-card-surface mr-card-grid mr-clickable-card">
                          <div
                            className={`mr-card-grid-banner${entry.bannerAsset ? ' has-media' : ''}`}
                            style={{ '--mr-project-color': entry.color } as CSSProperties}
                          >
                            {entry.bannerAsset && (
                              <AssetMedia
                                src={entry.bannerAsset.src}
                                alt={`${entry.title} banner`}
                                mediaType={entry.bannerAsset.mediaType}
                                className="mr-grid-banner-media"
                              />
                            )}
                          </div>
                          <div className="mr-card-grid-body">
                            <div className="mr-card-grid-top">
                              <ModrinthAvatar
                                src={entry.iconSrc}
                                alt={entry.title}
                                size={64}
                                asset={entry.iconAsset}
                                noShadow
                              />
                              <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
                                <h3 className="mr-card-title" style={{ fontSize: 17 }}>
                                  {entry.title}
                                </h3>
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
                )}
              </section>
            </div>
          ) : (
            /* INDIVIDUAL PROJECT PAGE */
            <div className="mr-project-page-wrap">
              <button
                type="button"
                className="mr-back-link"
                onClick={() => setSelectedProjectId(null)}
              >
                <ArrowLeft size={15} />
                <span>Back to {navSection}</span>
              </button>

              <section className="mr-project-header">
                <div className="mr-project-header-main">
                  <ModrinthAvatar
                    src={selectedProject.iconSrc}
                    alt={selectedProject.title}
                    size={96}
                    asset={selectedProject.iconAsset}
                  />
                  <div className="mr-project-header-info">
                    <h1 className="mr-project-h1">{selectedProject.title}</h1>
                    <p className="mr-project-desc">{selectedProject.summary}</p>
                    <div className="mr-project-meta">
                      <span className="mr-stat-item" style={{ color: 'var(--mr-text-contrast)', fontWeight: 700 }}>
                        <Download size={15} /> {selectedProject.downloads}
                        <span style={{ fontWeight: 400, color: 'var(--mr-text-secondary)' }}>downloads</span>
                      </span>
                      <span className="mr-stat-item" style={{ color: 'var(--mr-text-contrast)', fontWeight: 700 }}>
                        <Heart size={15} /> {selectedProject.followers}
                        <span style={{ fontWeight: 400, color: 'var(--mr-text-secondary)' }}>followers</span>
                      </span>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                        {selectedProject.categories.map((cat) => (
                          <span key={cat} className="mr-tag">
                            {cat}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mr-project-actions">
                  <button
                    type="button"
                    className="mr-btn-primary"
                    onClick={() => triggerToast(`Downloading ${selectedProject.title} v1.4.2...`)}
                  >
                    <Download size={16} /> Download
                  </button>
                  <button
                    type="button"
                    className={`mr-btn-secondary${followedIds[selectedProject.id] ? ' is-followed' : ''}`}
                    title="Follow"
                    onClick={() => toggleFollow(selectedProject.id)}
                  >
                    <Heart
                      size={15}
                      fill={followedIds[selectedProject.id] ? 'currentColor' : 'none'}
                    />
                  </button>
                  <button
                    type="button"
                    className="mr-btn-secondary"
                    title="Share"
                    onClick={() => triggerToast('Project link copied')}
                  >
                    <Share2 size={15} />
                  </button>
                  <button
                    type="button"
                    className="mr-btn-secondary"
                    title="Report"
                    onClick={() => triggerToast('Report form opened')}
                  >
                    <Flag size={15} />
                  </button>
                </div>
              </section>

              <div className="mr-project-tabs" role="tablist">
                {(
                  [
                    { id: 'description', label: 'Description' },
                    { id: 'gallery', label: 'Gallery' },
                    { id: 'changelog', label: 'Changelog' },
                    { id: 'versions', label: 'Versions' },
                  ] as { id: ProjectTab; label: string }[]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={projectTab === tab.id}
                    className={`mr-tab-pill${projectTab === tab.id ? ' active' : ''}`}
                    onClick={() => setProjectTab(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="mr-project-body">
                {/* Main Tab Content */}
                <div className="mr-panel-card mr-markdown-body">
                  {projectTab === 'description' && (
                    <>
                      {selectedProject.isUser && activeBanner && (
                        <div
                          className="mr-hero-banner-wrap"
                          onClick={() => setLightboxMedia(activeBanner)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') setLightboxMedia(activeBanner)
                          }}
                        >
                          <AssetMedia
                            src={activeBanner.src}
                            alt={`${selectedProject.title} banner`}
                            mediaType={activeBanner.mediaType}
                            className="mr-hero-banner-media"
                          />
                        </div>
                      )}

                      <h2 className="mr-md-h2">About {selectedProject.title}</h2>
                      <p className="mr-md-p">{selectedProject.summary}</p>
                      <p className="mr-md-p">
                        Designed with performance, clean visuals, and seamless vanilla integration in mind. Works out of the box in singleplayer worlds and dedicated multiplayer servers without extra configuration.
                      </p>

                      <h3 className="mr-md-h3">Key Features</h3>
                      <ul className="mr-md-list">
                        <li>Native support for {selectedProject.loaders.join(', ')} on Minecraft 1.21.4, 1.21.1, and 1.20.4</li>
                        <li>Balanced progression with server-friendly syncing and zero worldgen lock-in</li>
                        <li>Full datapack and resource pack customization support</li>
                        <li>Lightweight footprint suitable for large community modpacks</li>
                      </ul>

                      <h3 className="mr-md-h3">Installation</h3>
                      <ol className="mr-md-list">
                        <li>Install the matching mod loader ({selectedProject.loaders[0] ?? 'Fabric'}) for your Minecraft version.</li>
                        <li>Place the downloaded <code>.jar</code> file into your <code>mods</code> directory.</li>
                        <li>Launch the game and enjoy!</li>
                      </ol>
                    </>
                  )}

                  {projectTab === 'gallery' && (
                    <div className="mr-gallery-grid">
                      {selectedProject.isUser ? (
                        <>
                          {allBanners.map((banner, idx) => (
                            <figure
                              key={banner.id}
                              className="mr-gallery-card"
                              onClick={() => setLightboxMedia(banner)}
                            >
                              <div className="mr-gallery-media-box">
                                <AssetMedia
                                  src={banner.src}
                                  alt={banner.name}
                                  mediaType={banner.mediaType}
                                  className="mr-gallery-media"
                                />
                              </div>
                              <figcaption className="mr-gallery-caption">
                                <strong>Banner #{idx + 1}</strong>
                                <span>{banner.name}</span>
                              </figcaption>
                            </figure>
                          ))}
                          {allIcons.map((icon, idx) => (
                            <figure
                              key={icon.id}
                              className="mr-gallery-card"
                              onClick={() => setLightboxMedia(icon)}
                            >
                              <div className="mr-gallery-media-box is-square">
                                <AssetMedia
                                  src={icon.src}
                                  alt={icon.name}
                                  mediaType={icon.mediaType}
                                  className="mr-gallery-media is-contain"
                                />
                              </div>
                              <figcaption className="mr-gallery-caption">
                                <strong>Icon #{idx + 1}</strong>
                                <span>{icon.name}</span>
                              </figcaption>
                            </figure>
                          ))}
                        </>
                      ) : (
                        <figure className="mr-gallery-card">
                          <div
                            className="mr-gallery-media-box"
                            style={{
                              background: `linear-gradient(135deg, ${selectedProject.color} 0%, #111827 100%)`,
                              display: 'grid',
                              placeItems: 'center',
                            }}
                          >
                            <ModrinthAvatar
                              src={selectedProject.iconSrc}
                              alt={selectedProject.title}
                              size={96}
                            />
                          </div>
                          <figcaption className="mr-gallery-caption">
                            <strong>Featured Artwork</strong>
                            <span>{selectedProject.title}</span>
                          </figcaption>
                        </figure>
                      )}
                    </div>
                  )}

                  {projectTab === 'changelog' && (
                    <div className="mr-changelog-list">
                      <article className="mr-changelog-item">
                        <div className="mr-changelog-head">
                          <strong>v1.4.2 — Minecraft 1.21.4</strong>
                          <span>{selectedProject.updatedLabel}</span>
                        </div>
                        <ul className="mr-md-list">
                          <li>Updated compatibility for latest 1.21.4 builds.</li>
                          <li>Improved rendering performance and reduced memory allocations.</li>
                          <li>Fixed minor synchronization issues in multiplayer sessions.</li>
                        </ul>
                      </article>
                      <article className="mr-changelog-item">
                        <div className="mr-changelog-head">
                          <strong>v1.4.0 — Content &amp; Polish</strong>
                          <span>3 weeks ago</span>
                        </div>
                        <ul className="mr-md-list">
                          <li>Added new visual effects and updated textures.</li>
                          <li>Expanded configuration options and localized tooltips.</li>
                        </ul>
                      </article>
                    </div>
                  )}

                  {projectTab === 'versions' && (
                    <div className="mr-versions-table">
                      {[
                        { ver: '1.4.2', mc: '1.21.4', type: 'Release', date: selectedProject.updatedLabel, dl: '24.8K' },
                        { ver: '1.4.1', mc: '1.21.1', type: 'Release', date: '2 weeks ago', dl: '51.3K' },
                        { ver: '1.3.8-beta', mc: '1.20.4', type: 'Beta', date: '1 month ago', dl: '19.1K' },
                      ].map((row) => (
                        <div key={row.ver} className="mr-version-row">
                          <div className="mr-version-main">
                            <span className={`mr-release-badge ${row.type === 'Release' ? 'is-release' : 'is-beta'}`}>
                              {row.type[0]}
                            </span>
                            <div>
                              <div className="mr-version-name">
                                {selectedProject.title} {row.ver}
                              </div>
                              <div className="mr-version-sub">
                                {selectedProject.loaders.join(', ')} • {row.mc} • Published {row.date}
                              </div>
                            </div>
                          </div>
                          <div className="mr-version-right">
                            <span className="mr-version-dl">
                              <Download size={13} /> {row.dl}
                            </span>
                            <button
                              type="button"
                              className="mr-btn-secondary"
                              style={{ padding: '6px 10px', fontSize: 12.5 }}
                              onClick={() => triggerToast(`Downloading v${row.ver}...`)}
                            >
                              <Download size={14} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Right Modrinth Sidebar */}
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
                      {selectedProject.loaders.map((l) => (
                        <span key={l} className="mr-tag is-loader" data-loader={l}>
                          {l}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mr-panel-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--mr-text-contrast)' }}>
                      Project members
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <ModrinthAvatar
                        src={selectedProject.iconSrc}
                        alt={selectedProject.author}
                        size={36}
                        asset={selectedProject.iconAsset}
                        circle
                        noShadow
                      />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--mr-text-contrast)' }}>
                          {selectedProject.author}
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--mr-text-secondary)' }}>Owner</div>
                      </div>
                    </div>
                  </div>

                  <div className="mr-panel-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--mr-text-contrast)' }}>
                      Details
                    </div>
                    <div style={{ fontSize: 12.5, display: 'flex', justifyContent: 'space-between' }}>
                      <span>Environment</span>
                      <strong style={{ color: 'var(--mr-text-contrast)' }}>{selectedProject.environment}</strong>
                    </div>
                    <div style={{ fontSize: 12.5, display: 'flex', justifyContent: 'space-between' }}>
                      <span>License</span>
                      <strong style={{ color: 'var(--mr-text-contrast)' }}>MIT</strong>
                    </div>
                    <div style={{ fontSize: 12.5, display: 'flex', justifyContent: 'space-between' }}>
                      <span>Updated</span>
                      <strong style={{ color: 'var(--mr-text-contrast)' }}>{selectedProject.updatedLabel}</strong>
                    </div>
                  </div>

                  <div className="mr-panel-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--mr-text-contrast)' }}>
                      Links
                    </div>
                    {['Report issues', 'View source', 'Visit wiki'].map((label) => (
                      <button
                        key={label}
                        type="button"
                        className="mr-link-row"
                        onClick={() => triggerToast(`${label} — preview mode`)}
                      >
                        <span>{label}</span>
                        <ExternalLink size={13} />
                      </button>
                    ))}
                  </div>
                </aside>
              </div>
            </div>
          )}
        </div>

        {/* Lightbox */}
        {lightboxMedia && (
          <div className="platform-lightbox" onClick={() => setLightboxMedia(null)}>
            <div className="platform-lightbox-content" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                className="platform-lightbox-close"
                onClick={() => setLightboxMedia(null)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
              <AssetMedia
                src={lightboxMedia.src}
                alt={lightboxMedia.name}
                mediaType={lightboxMedia.mediaType}
                className="platform-lightbox-media"
              />
            </div>
          </div>
        )}

        {/* Subtle toast */}
        {toastText && <div className="platform-toast">{toastText}</div>}
      </div>
    </div>
  )
}

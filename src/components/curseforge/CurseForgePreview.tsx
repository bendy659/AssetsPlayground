import { useMemo, useState } from 'react'
import {
  Calendar,
  Check,
  ChevronRight,
  Download,
  Flame,
  HardDrive,
  LayoutGrid,
  LayoutList,
  MessageSquare,
  Search,
  Send,
  Tag,
  X,
} from 'lucide-react'
import { NEIGHBOR_MODS } from '../../data/demoAssets'
import type { AppTheme, MediaAsset, ModMetadata } from '../../types/playground'
import { AssetMedia } from '../shell/AssetMedia'
import { CurseForgeIcon } from './CurseForgeIcon'

interface CurseForgePreviewProps {
  theme: AppTheme
  activeIcon: MediaAsset
  activeBanner: MediaAsset | null
  allIcons: MediaAsset[]
  allBanners: MediaAsset[]
  metadata: ModMetadata
}

interface CfProjectEntry {
  id: string
  title: string
  author: string
  summary: string
  downloads: string
  downloadsNum: number
  updatedLabel: string
  loaders: string[]
  categories: string[]
  fileSizeLabel: string
  mcVersion: string
  iconSrc: string
  isUser: boolean
  iconAsset?: MediaAsset
}

interface MockComment {
  id: string
  author: string
  time: string
  text: string
}

type CfTab = 'description' | 'comments' | 'files' | 'images' | 'relations'
type CfSort = 'popularity' | 'downloads' | 'updated'
type CfNavSection = 'Mods' | 'Modpacks' | 'Resource Packs' | 'Shaders'

const CF_LOADERS = ['Fabric', 'NeoForge', 'Forge', 'Quilt']
const CF_VERSIONS = ['1.21.4', '1.21.1', '1.20.4']

function parseMetric(raw: string): number {
  const clean = raw.replace(/,/g, '').trim().toUpperCase()
  const num = parseFloat(clean)
  if (Number.isNaN(num)) return 0
  if (clean.endsWith('M')) return num * 1_000_000
  if (clean.endsWith('K')) return num * 1_000
  return num
}

export function CurseForgePreview({
  theme,
  activeIcon,
  activeBanner,
  allIcons,
  allBanners,
  metadata,
}: CurseForgePreviewProps) {
  const [navSection, setNavSection] = useState<CfNavSection>('Mods')
  const [viewLayout, setViewLayout] = useState<'list' | 'grid'>('list')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<CfTab>('description')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<CfSort>('popularity')
  const [filterLoaders, setFilterLoaders] = useState<string[]>([])
  const [filterVersion, setFilterVersion] = useState<string>('all')
  const [toastText, setToastText] = useState<string | null>(null)
  const [lightboxMedia, setLightboxMedia] = useState<MediaAsset | null>(null)
  const [commentInput, setCommentInput] = useState('')
  const [comments, setComments] = useState<MockComment[]>([
    {
      id: 'c1',
      author: 'CraftMaster99',
      time: '4 hours ago',
      text: 'Works flawlessly on 1.21.4 with shaders! Thanks for the quick update.',
    },
    {
      id: 'c2',
      author: 'VoxelBuilder',
      time: '2 days ago',
      text: 'Love the art direction and how lightweight this feels in our SMP pack.',
    },
  ])

  const triggerToast = (msg: string) => {
    setToastText(msg)
    window.setTimeout(() => {
      setToastText((curr) => (curr === msg ? null : curr))
    }, 2200)
  }

  const projects: CfProjectEntry[] = useMemo(() => {
    const userProject: CfProjectEntry = {
      id: 'user-project',
      title: metadata.title || 'Untitled Mod',
      author: metadata.author || 'creator',
      summary: metadata.summary || 'No description provided.',
      downloads: metadata.downloads,
      downloadsNum: parseMetric(metadata.downloads),
      updatedLabel: metadata.updatedLabel,
      loaders: metadata.loaders,
      categories: metadata.categories,
      fileSizeLabel: '3.4 MB',
      mcVersion: '1.21.4',
      iconSrc: activeIcon.src,
      isUser: true,
      iconAsset: activeIcon,
    }

    const neighbors: CfProjectEntry[] = NEIGHBOR_MODS.map((m) => ({
      id: m.id,
      title: m.title,
      author: m.author,
      summary: m.summary,
      downloads: m.downloads,
      downloadsNum: parseMetric(m.downloads),
      updatedLabel: m.updatedLabel,
      loaders: m.loaders,
      categories: m.categories,
      fileSizeLabel: m.fileSizeLabel,
      mcVersion: m.mcVersion,
      iconSrc: m.iconSrc,
      isUser: false,
    }))

    return [neighbors[0], userProject, ...neighbors.slice(1)]
  }, [activeIcon, metadata])

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const list = projects.filter((p) => {
      if (q && !`${p.title} ${p.author} ${p.summary}`.toLowerCase().includes(q)) return false
      if (filterLoaders.length > 0 && !filterLoaders.some((l) => p.loaders.includes(l))) return false
      if (filterVersion !== 'all' && p.mcVersion !== filterVersion) return false
      return true
    })

    if (sortBy === 'downloads') return [...list].sort((a, b) => b.downloadsNum - a.downloadsNum)
    if (sortBy === 'updated') return [...list].sort((a, b) => (a.isUser ? -1 : b.isUser ? 1 : 0))
    return list
  }, [projects, searchQuery, filterLoaders, filterVersion, sortBy])

  const selectedProject = selectedId ? projects.find((p) => p.id === selectedId) ?? null : null

  const openProject = (id: string) => {
    setSelectedId(id)
    setActiveTab('description')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const toggleLoader = (loader: string) => {
    setFilterLoaders((prev) =>
      prev.includes(loader) ? prev.filter((item) => item !== loader) : [...prev, loader],
    )
  }

  const submitComment = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = commentInput.trim()
    if (!trimmed) return
    setComments((prev) => [
      {
        id: `c-${Date.now()}`,
        author: metadata.author || 'You',
        time: 'Just now',
        text: trimmed,
      },
      ...prev,
    ])
    setCommentInput('')
  }

  return (
    <div className="cf-scope" data-cf-theme={theme}>
      <div className="cf-page cf-fullpage">
        {/* Authentic CurseForge Header */}
        <header className="cf-navbar">
          <div className="cf-navbar-inner">
            <div className="cf-nav-left">
              <button
                type="button"
                className="cf-logo cf-logo-btn"
                onClick={() => setSelectedId(null)}
              >
                <span className="cf-logo-mark">
                  <Flame size={14} />
                </span>
                <span>CurseForge</span>
              </button>

              <nav className="cf-nav-links" aria-label="CurseForge sections">
                {(['Mods', 'Modpacks', 'Resource Packs', 'Shaders'] as CfNavSection[]).map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    className={`cf-nav-link-btn${!selectedProject && navSection === sec ? ' active' : ''}`}
                    onClick={() => {
                      setNavSection(sec)
                      setSelectedId(null)
                    }}
                  >
                    {sec}
                  </button>
                ))}
              </nav>
            </div>

            <button
              type="button"
              className="cf-btn-orange"
              style={{ padding: '6px 12px', fontSize: 12 }}
              onClick={() => triggerToast('CurseForge App launcher triggered')}
            >
              <Flame size={13} /> Get CurseForge App
            </button>
          </div>
        </header>

        <div className="cf-main-container">
          {!selectedProject ? (
            /* BROWSE PROJECTS LIST / GRID */
            <div className="cf-browse-layout">
              <aside className="cf-filter-sidebar">
                <div className="cf-panel cf-filter-panel">
                  <div className="cf-filter-group">
                    <div className="cf-filter-title">Game Version</div>
                    <select
                      className="cf-select"
                      style={{ width: '100%' }}
                      value={filterVersion}
                      onChange={(e) => setFilterVersion(e.target.value)}
                    >
                      <option value="all">All Versions</option>
                      {CF_VERSIONS.map((v) => (
                        <option key={v} value={v}>
                          Minecraft {v}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="cf-filter-group">
                    <div className="cf-filter-title">Mod Loaders</div>
                    <div className="cf-filter-list">
                      {CF_LOADERS.map((loader) => {
                        const checked = filterLoaders.includes(loader)
                        return (
                          <button
                            key={loader}
                            type="button"
                            className={`cf-filter-item${checked ? ' active' : ''}`}
                            onClick={() => toggleLoader(loader)}
                          >
                            <span className={`cf-filter-box${checked ? ' checked' : ''}`}>
                              {checked && <Check size={11} />}
                            </span>
                            <span>{loader}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {(filterLoaders.length > 0 || filterVersion !== 'all' || searchQuery) && (
                    <button
                      type="button"
                      className="cf-btn-ghost"
                      style={{ width: '100%' }}
                      onClick={() => {
                        setFilterLoaders([])
                        setFilterVersion('all')
                        setSearchQuery('')
                      }}
                    >
                      Reset Filters
                    </button>
                  )}
                </div>
              </aside>

              <section className="cf-browse-main">
                <div className="cf-browse-header">
                  <h1>Minecraft {navSection}</h1>
                  <span style={{ fontSize: 12.5, color: 'var(--cf-text-muted)' }}>
                    {filteredProjects.length} results
                  </span>
                </div>

                <div className="cf-search-toolbar">
                  <div className="cf-search-input-wrap">
                    <Search size={15} className="cf-search-icon" />
                    <input
                      type="text"
                      className="cf-search-input"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={`Search for Minecraft ${navSection.toLowerCase()}...`}
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        className="cf-search-clear"
                        onClick={() => setSearchQuery('')}
                        aria-label="Clear search"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>

                  <select
                    className="cf-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as CfSort)}
                    aria-label="Sort"
                  >
                    <option value="popularity">Sort by: Popularity</option>
                    <option value="downloads">Sort by: Total Downloads</option>
                    <option value="updated">Sort by: Last Updated</option>
                  </select>

                  <div className="cf-view-toggle" role="group" aria-label="View layout">
                    <button
                      type="button"
                      className={viewLayout === 'list' ? 'active' : ''}
                      onClick={() => setViewLayout('list')}
                      title="List View"
                    >
                      <LayoutList size={15} />
                    </button>
                    <button
                      type="button"
                      className={viewLayout === 'grid' ? 'active' : ''}
                      onClick={() => setViewLayout('grid')}
                      title="Grid View"
                    >
                      <LayoutGrid size={15} />
                    </button>
                  </div>
                </div>

                {filteredProjects.length === 0 ? (
                  <div className="cf-panel" style={{ textAlign: 'center', padding: 36 }}>
                    <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--cf-text-primary)' }}>
                      No matching projects
                    </div>
                  </div>
                ) : viewLayout === 'list' ? (
                  <div className="cf-list-stack">
                    {filteredProjects.map((entry) => (
                      <div
                        key={entry.id}
                        className="cf-card-container"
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
                        <article className="cf-card-list cf-clickable-card">
                          <CurseForgeIcon
                            src={entry.iconSrc}
                            alt={entry.title}
                            size={108}
                            radiusPx={0}
                            extraClassName="cf-card-list-art"
                            asset={entry.iconAsset}
                          />

                          <div className="cf-card-list-body">
                            <div className="cf-card-title-row">
                              <h3 className="cf-card-title">{entry.title}</h3>
                              <span className="cf-card-author">
                                By <strong>{entry.author}</strong>
                              </span>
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
                            <button
                              type="button"
                              className="cf-btn-orange"
                              onClick={(e) => {
                                e.stopPropagation()
                                triggerToast(`Installing ${entry.title} via CurseForge App...`)
                              }}
                            >
                              <Flame size={14} /> Install
                            </button>
                            <button
                              type="button"
                              className="cf-btn-ghost"
                              onClick={(e) => {
                                e.stopPropagation()
                                triggerToast(`Downloading ${entry.title}...`)
                              }}
                            >
                              <Download size={13} /> Download
                            </button>
                          </div>
                        </article>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="cf-grid-list">
                    {filteredProjects.map((entry) => (
                      <article
                        key={entry.id}
                        className="cf-card-grid cf-clickable-card"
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
                        <div className="cf-card-grid-art-wrap">
                          <CurseForgeIcon
                            src={entry.iconSrc}
                            alt={entry.title}
                            fillSquare
                            radiusPx={0}
                            borderless
                            asset={entry.iconAsset}
                          />
                        </div>
                        <div className="cf-card-grid-body">
                          <h3 className="cf-card-title">{entry.title}</h3>
                          <span className="cf-card-author">
                            By <strong>{entry.author}</strong>
                          </span>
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
                )}
              </section>
            </div>
          ) : (
            /* INDIVIDUAL PROJECT PAGE */
            <div className="cf-project-page-wrap">
              <nav className="cf-breadcrumbs" aria-label="Breadcrumbs">
                <button type="button" onClick={() => setSelectedId(null)}>
                  Minecraft
                </button>
                <ChevronRight size={13} />
                <button type="button" onClick={() => setSelectedId(null)}>
                  {navSection}
                </button>
                <ChevronRight size={13} />
                <span className="current">{selectedProject.title}</span>
              </nav>

              <section className="cf-project-header">
                <div className="cf-project-header-left">
                  <CurseForgeIcon
                    src={selectedProject.iconSrc}
                    alt={selectedProject.title}
                    size={72}
                    radiusPx={2}
                    asset={selectedProject.iconAsset}
                  />
                  <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 5 }}>
                    <h1 className="cf-project-h1">{selectedProject.title}</h1>
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12, fontSize: 13 }}>
                      <span className="cf-card-author">
                        By <strong>{selectedProject.author}</strong>
                      </span>
                      <span className="cf-meta-item">
                        <Download size={13} /> {selectedProject.downloads} Downloads
                      </span>
                      <span className="cf-meta-item">
                        <Calendar size={13} /> Updated {selectedProject.updatedLabel}
                      </span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="cf-btn-orange"
                    onClick={() => triggerToast(`Opening ${selectedProject.title} in CurseForge App...`)}
                  >
                    <Flame size={15} /> Install
                  </button>
                  <button
                    type="button"
                    className="cf-btn-ghost"
                    onClick={() => triggerToast(`Downloading ${selectedProject.title}...`)}
                  >
                    <Download size={14} /> Download
                  </button>
                </div>
              </section>

              <div className="cf-project-tabs" role="tablist">
                {(
                  [
                    { id: 'description', label: 'Description' },
                    { id: 'comments', label: `Comments (${comments.length})` },
                    { id: 'files', label: 'Files' },
                    { id: 'images', label: 'Images' },
                    { id: 'relations', label: 'Relations' },
                  ] as { id: CfTab; label: string }[]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab.id}
                    className={`cf-project-tab${activeTab === tab.id ? ' active' : ''}`}
                    onClick={() => setActiveTab(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="cf-project-layout">
                <div className="cf-panel cf-desc-body">
                  {activeTab === 'description' && (
                    <>
                      {selectedProject.isUser && activeBanner && (
                        <div
                          className="cf-hero-banner"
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
                            className="cf-hero-banner-media"
                          />
                        </div>
                      )}

                      <h2 className="cf-md-h2">{selectedProject.title}</h2>
                      <p className="cf-md-p">{selectedProject.summary}</p>
                      <p className="cf-md-p">
                        Built for {selectedProject.loaders.join(' & ')} on Minecraft {selectedProject.mcVersion}. Includes full multiplayer support, configurable mechanics, and seamless compatibility with popular CurseForge modpacks.
                      </p>

                      <h3 className="cf-md-h3">Highlights</h3>
                      <ul className="cf-md-list">
                        <li>Drop-in installation with zero required dependencies</li>
                        <li>Clean vanilla-friendly progression and visual polish</li>
                        <li>Actively maintained for latest Minecraft releases</li>
                      </ul>
                    </>
                  )}

                  {activeTab === 'comments' && (
                    <div className="cf-comments-wrap">
                      <form className="cf-comment-form" onSubmit={submitComment}>
                        <input
                          type="text"
                          className="cf-comment-input"
                          value={commentInput}
                          onChange={(e) => setCommentInput(e.target.value)}
                          placeholder="Write a comment..."
                        />
                        <button type="submit" className="cf-btn-orange">
                          <Send size={13} /> Post
                        </button>
                      </form>

                      <div className="cf-comment-list">
                        {comments.map((c) => (
                          <div key={c.id} className="cf-comment-card">
                            <div className="cf-comment-head">
                              <span className="cf-comment-author">
                                <MessageSquare size={12} /> {c.author}
                              </span>
                              <span className="cf-comment-time">{c.time}</span>
                            </div>
                            <p className="cf-comment-text">{c.text}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeTab === 'files' && (
                    <div className="cf-files-table">
                      {[
                        { name: `${selectedProject.title.replace(/\s+/g, '-')}-1.4.2.jar`, mc: '1.21.4', size: selectedProject.fileSizeLabel, date: selectedProject.updatedLabel, type: 'R' },
                        { name: `${selectedProject.title.replace(/\s+/g, '-')}-1.4.1.jar`, mc: '1.21.1', size: '3.2 MB', date: '2 weeks ago', type: 'R' },
                        { name: `${selectedProject.title.replace(/\s+/g, '-')}-1.3.9-beta.jar`, mc: '1.20.4', size: '3.1 MB', date: '1 month ago', type: 'B' },
                      ].map((f) => (
                        <div key={f.name} className="cf-file-row">
                          <div className="cf-file-left">
                            <span className={`cf-file-badge ${f.type === 'R' ? 'is-r' : 'is-b'}`}>
                              {f.type}
                            </span>
                            <div>
                              <div className="cf-file-name">{f.name}</div>
                              <div className="cf-file-meta">
                                {selectedProject.loaders.join(', ')} · {f.mc} · {f.size} · {f.date}
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            className="cf-btn-ghost"
                            onClick={() => triggerToast(`Downloading ${f.name}...`)}
                          >
                            <Download size={13} /> Download
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeTab === 'images' && (
                    <div className="cf-images-grid">
                      {selectedProject.isUser ? (
                        <>
                          {allBanners.map((b) => (
                            <div
                              key={b.id}
                              className="cf-image-card"
                              onClick={() => setLightboxMedia(b)}
                            >
                              <AssetMedia
                                src={b.src}
                                alt={b.name}
                                mediaType={b.mediaType}
                                className="cf-image-card-media"
                              />
                              <div className="cf-image-card-label">{b.name}</div>
                            </div>
                          ))}
                          {allIcons.map((ic) => (
                            <div
                              key={ic.id}
                              className="cf-image-card"
                              onClick={() => setLightboxMedia(ic)}
                            >
                              <AssetMedia
                                src={ic.src}
                                alt={ic.name}
                                mediaType={ic.mediaType}
                                className="cf-image-card-media is-contain"
                              />
                              <div className="cf-image-card-label">{ic.name}</div>
                            </div>
                          ))}
                        </>
                      ) : (
                        <div className="cf-image-card">
                          <img src={selectedProject.iconSrc} alt={selectedProject.title} className="cf-image-card-media is-contain" />
                          <div className="cf-image-card-label">{selectedProject.title}</div>
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === 'relations' && (
                    <div className="cf-related-list">
                      {projects
                        .filter((p) => p.id !== selectedProject.id)
                        .slice(0, 4)
                        .map((rel) => (
                          <button
                            key={rel.id}
                            type="button"
                            className="cf-related-row cf-clickable-row"
                            onClick={() => openProject(rel.id)}
                          >
                            <CurseForgeIcon
                              src={rel.iconSrc}
                              alt={rel.title}
                              size={48}
                              radiusPx={2}
                              asset={rel.iconAsset}
                            />
                            <div style={{ minWidth: 0, textAlign: 'left', flex: 1 }}>
                              <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--cf-text-primary)' }}>
                                {rel.title}
                              </div>
                              <div style={{ fontSize: 12, color: 'var(--cf-text-muted)' }}>
                                By {rel.author} · Optional Dependency
                              </div>
                            </div>
                            <span className="cf-pill">Compatible</span>
                          </button>
                        ))}
                    </div>
                  )}
                </div>

                {/* Right Sidebar */}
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
                      <strong style={{ color: 'var(--cf-text-primary)' }}>
                        {selectedProject.loaders.join(', ')}
                      </strong>
                    </div>
                    <div style={{ fontSize: 12.5, display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--cf-text-muted)' }}>File Size</span>
                      <strong style={{ color: 'var(--cf-text-primary)' }}>
                        {selectedProject.fileSizeLabel}
                      </strong>
                    </div>
                    <div className="cf-pill-row">
                      {selectedProject.categories.map((c) => (
                        <span key={c} className="cf-pill">
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="cf-panel" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--cf-text-primary)' }}>
                      Related Projects
                    </div>
                    <div className="cf-related-list">
                      {projects
                        .filter((p) => p.id !== selectedProject.id)
                        .slice(0, 3)
                        .map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            className="cf-related-row cf-clickable-row"
                            onClick={() => openProject(n.id)}
                          >
                            <CurseForgeIcon
                              src={n.iconSrc}
                              alt={n.title}
                              size={48}
                              radiusPx={2}
                              asset={n.iconAsset}
                            />
                            <div style={{ minWidth: 0, textAlign: 'left' }}>
                              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--cf-text-primary)' }}>
                                {n.title}
                              </div>
                              <div style={{ fontSize: 11.5, color: 'var(--cf-text-muted)' }}>
                                By {n.author}
                              </div>
                            </div>
                          </button>
                        ))}
                    </div>
                  </div>
                </aside>
              </div>
            </div>
          )}
        </div>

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

        {toastText && <div className="platform-toast">{toastText}</div>}
      </div>
    </div>
  )
}

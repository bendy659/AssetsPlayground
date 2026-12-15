import type { MediaAsset, ModMetadata, NeighborMod } from '../types/playground'

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`
}

export function createFallbackAvatar(title: string, accentColor = '#38bdf8'): MediaAsset {
  const clean = title.trim() || 'A'
  const words = clean.split(/\s+/).filter(Boolean)
  const initials =
    words.length >= 2
      ? `${words[0][0]}${words[1][0]}`.toUpperCase()
      : clean.slice(0, 2).toUpperCase()

  const safeInitials = initials.replace(/[<>&"']/g, '')
  const safeAccent = /^#[0-9a-fA-F]{6}$/.test(accentColor) ? accentColor : '#38bdf8'

  const src = svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#181b24"/>
          <stop offset="100%" stop-color="#0d1017"/>
        </linearGradient>
      </defs>
      <rect width="512" height="512" fill="url(#bg)"/>
      <circle cx="256" cy="256" r="190" fill="${safeAccent}" fill-opacity="0.16"/>
      <text x="256" y="294" text-anchor="middle" fill="${safeAccent}" font-family="Inter, Arial, sans-serif" font-weight="800" font-size="168" letter-spacing="-4">${safeInitials}</text>
    </svg>
  `)

  return {
    id: 'fallback-avatar',
    name: 'avatar-placeholder.svg',
    src,
    mediaType: 'image',
    diagnostics: {
      width: 512,
      height: 512,
      aspectRatio: 1,
      isSquare: true,
      fileSizeBytes: null,
      mimeType: 'image/svg+xml',
      hasTransparency: false,
      hasTransparentCorners: false,
      isAutoPixelatedOnModrinth: false,
      dominantColor: safeAccent,
    },
  }
}

export const DEFAULT_MOD_METADATA: ModMetadata = {
  title: 'Aetherian Artifacts',
  author: 'denis_dev',
  summary:
    'Добавляет древние реликвии, кристаллы резонанса и новые механики крафта в стиле ванильного Minecraft.',
  downloads: '148.2K',
  followers: '3,412',
  updatedLabel: '2 days ago',
  loaders: ['Fabric', 'NeoForge'],
  categories: ['Adventure', 'Magic', 'Equipment'],
  environment: 'Client & server',
}

function makeNeighborIcon(
  bg1: string,
  bg2: string,
  accent: string,
  shape: 'hex' | 'gear' | 'leaf' | 'book' | 'spark',
): string {
  const shapes: Record<typeof shape, string> = {
    hex: `<polygon points="128,36 208,82 208,174 128,220 48,174 48,82" fill="${accent}" fill-opacity="0.92"/><polygon points="128,72 176,100 176,156 128,184 80,156 80,100" fill="#ffffff" fill-opacity="0.28"/>`,
    gear: `<circle cx="128" cy="128" r="64" fill="none" stroke="${accent}" stroke-width="26" stroke-dasharray="28 16"/><circle cx="128" cy="128" r="28" fill="${accent}"/>`,
    leaf: `<path d="M62 186 C62 104 126 52 198 56 C198 136 146 196 62 186 Z" fill="${accent}"/><path d="M74 176 L166 86" stroke="#052e16" stroke-width="10" stroke-linecap="round"/>`,
    book: `<rect x="60" y="54" width="136" height="148" rx="16" fill="${accent}"/><rect x="82" y="54" width="14" height="148" fill="#000000" fill-opacity="0.22"/><circle cx="136" cy="118" r="22" fill="#ffffff" fill-opacity="0.85"/>`,
    spark: `<path d="M128 38 L152 104 L218 128 L152 152 L128 218 L104 152 L38 128 L104 104 Z" fill="${accent}"/>`,
  }

  return svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${bg1}"/>
          <stop offset="100%" stop-color="${bg2}"/>
        </linearGradient>
      </defs>
      <rect width="256" height="256" fill="url(#g)"/>
      ${shapes[shape]}
    </svg>
  `)
}

export const NEIGHBOR_MODS: NeighborMod[] = [
  {
    id: 'neighbor-prism',
    title: 'Prism Render Engine',
    author: 'jellycore',
    summary:
      'Modern rendering pipeline and chunk optimizer that dramatically boosts frame rates and reduces micro-stutter.',
    downloads: '18.4M',
    followers: '42.1K',
    updatedLabel: '5 days ago',
    loaders: ['Fabric', 'NeoForge'],
    categories: ['Optimization'],
    environment: 'Client',
    color: '#34d399',
    iconSrc: makeNeighborIcon('#064e3b', '#022c22', '#34d399', 'hex'),
    fileSizeLabel: '1.2 MB',
    mcVersion: '1.21.4',
  },
  {
    id: 'neighbor-clockwork',
    title: 'Clockwork Foundry',
    author: 'brassworks',
    summary:
      'Kinetic machinery, rotational automation, brass contraptions and modular factory blueprints for survival.',
    downloads: '9.2M',
    followers: '28.6K',
    updatedLabel: '1 week ago',
    loaders: ['NeoForge', 'Forge'],
    categories: ['Technology', 'Decoration'],
    environment: 'Client & server',
    color: '#f59e0b',
    iconSrc: makeNeighborIcon('#451a03', '#1c1917', '#fbbf24', 'gear'),
    fileSizeLabel: '14.8 MB',
    mcVersion: '1.21.1',
  },
  {
    id: 'neighbor-verdant',
    title: 'Verdant Horizons',
    author: 'biomelabs',
    summary:
      'Over 45 handcrafted overworld biomes with custom flora, ambient wildlife, and subtle terrain improvements.',
    downloads: '4.7M',
    followers: '15.3K',
    updatedLabel: '3 weeks ago',
    loaders: ['Fabric', 'Forge', 'NeoForge'],
    categories: ['Worldgen', 'Adventure'],
    environment: 'Client & server',
    color: '#22c55e',
    iconSrc: makeNeighborIcon('#14532d', '#0f172a', '#4ade80', 'leaf'),
    fileSizeLabel: '8.4 MB',
    mcVersion: '1.21.4',
  },
  {
    id: 'neighbor-arcane',
    title: 'Arcane Grimoire',
    author: 'runeweaver',
    summary:
      'Modular spellcrafting, enchanting altars, and boss encounters integrated smoothly into vanilla progression.',
    downloads: '2.1M',
    followers: '9,840',
    updatedLabel: '4 days ago',
    loaders: ['Fabric', 'NeoForge'],
    categories: ['Magic', 'Adventure'],
    environment: 'Client & server',
    color: '#a855f7',
    iconSrc: makeNeighborIcon('#3b0764', '#1e1b4b', '#c084fc', 'book'),
    fileSizeLabel: '6.1 MB',
    mcVersion: '1.21.4',
  },
  {
    id: 'neighbor-lumen',
    title: 'Lumen Dynamic Lights',
    author: 'solaris',
    summary:
      'Smooth handheld torches, glowing projectiles, and colored light emission without requiring external shaders.',
    downloads: '6.3M',
    followers: '19.4K',
    updatedLabel: '2 weeks ago',
    loaders: ['Fabric', 'Quilt'],
    categories: ['Optimization', 'Utility'],
    environment: 'Client',
    color: '#38bdf8',
    iconSrc: makeNeighborIcon('#0c4a6e', '#090d16', '#38bdf8', 'spark'),
    fileSizeLabel: '420 KB',
    mcVersion: '1.21.4',
  },
]

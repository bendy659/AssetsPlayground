import type { IconAsset, ModMetadata, NeighborMod } from '../types/playground'

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`
}

/**
 * Generates a genuine 16x16 pixel-art PNG data URL using an offscreen canvas
 * so naturalWidth === 16 (triggering real Modrinth `< 32px` auto-pixelation!).
 */
function createPixelArt16DataUrl(): string {
  if (typeof document === 'undefined') return ''
  const canvas = document.createElement('canvas')
  canvas.width = 16
  canvas.height = 16
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''

  const palette: Record<string, string> = {
    '.': 'transparent',
    'o': '#121722',
    'd': '#1d3557',
    'b': '#2b5876',
    'c': '#22d3ee',
    'l': '#a5f3fc',
    'w': '#ffffff',
    'p': '#818cf8',
    'g': '#34d399',
  }

  const grid = [
    '................',
    '......oooo......',
    '....oocllcoo....',
    '...oclwllccpo...',
    '..oclwllllcppo..',
    '..ocllccccbppo..',
    '.oocccgggcbppoo.',
    '.ooccgwggcbppoo.',
    '.ooccggggcbppoo.',
    '.oocccggccbppoo.',
    '..obccbbbbbppo..',
    '..oobbbbbbbdoo..',
    '...oobbbbddoo...',
    '....oobdddoo....',
    '......oooo......',
    '................',
  ]

  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const ch = grid[y][x]
      const color = palette[ch]
      if (color && color !== 'transparent') {
        ctx.fillStyle = color
        ctx.fillRect(x, y, 1, 1)
      }
    }
  }

  return canvas.toDataURL('image/png')
}

const DEMO_AETHER_CORE_SVG = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="55%" stop-color="#1e1b4b"/>
      <stop offset="100%" stop-color="#0b1120"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="46%" r="48%">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.55"/>
      <stop offset="55%" stop-color="#6366f1" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#0f172a" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="crystal" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#e0f2fe"/>
      <stop offset="45%" stop-color="#38bdf8"/>
      <stop offset="100%" stop-color="#4f46e5"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" fill="url(#bg)"/>
  <rect width="512" height="512" fill="url(#glow)"/>
  <rect x="28" y="28" width="456" height="456" rx="44" fill="none" stroke="#38bdf8" stroke-opacity="0.22" stroke-width="6"/>
  <polygon points="256,74 374,218 256,438 138,218" fill="url(#crystal)" stroke="#e0f2fe" stroke-width="8" stroke-linejoin="round"/>
  <polygon points="256,74 374,218 256,246" fill="#ffffff" fill-opacity="0.28"/>
  <polygon points="256,74 138,218 256,246" fill="#0ea5e9" fill-opacity="0.28"/>
  <polygon points="256,246 374,218 256,438" fill="#1e1b4b" fill-opacity="0.38"/>
  <circle cx="110" cy="116" r="10" fill="#7dd3fc" fill-opacity="0.8"/>
  <circle cx="404" cy="144" r="7" fill="#a5b4fc" fill-opacity="0.85"/>
  <circle cx="384" cy="390" r="12" fill="#38bdf8" fill-opacity="0.65"/>
</svg>
`)

const DEMO_VOXEL_BLADE_TRANSPARENT_SVG = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="blade" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#bbf7d0"/>
      <stop offset="45%" stop-color="#1bd96a"/>
      <stop offset="100%" stop-color="#047857"/>
    </linearGradient>
    <linearGradient id="hilt" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fde68a"/>
      <stop offset="100%" stop-color="#b45309"/>
    </linearGradient>
  </defs>
  <g transform="translate(256 256) rotate(45) translate(-256 -256)">
    <path d="M256 44 L310 116 L296 320 L216 320 L202 116 Z" fill="url(#blade)" stroke="#052e16" stroke-width="14" stroke-linejoin="round"/>
    <path d="M256 60 L256 312" stroke="#ecfdf5" stroke-width="10" stroke-linecap="round" stroke-opacity="0.7"/>
    <rect x="160" y="312" width="192" height="36" rx="12" fill="url(#hilt)" stroke="#451a03" stroke-width="12"/>
    <rect x="230" y="348" width="52" height="92" rx="10" fill="#78350f" stroke="#451a03" stroke-width="12"/>
    <circle cx="256" cy="448" r="24" fill="url(#hilt)" stroke="#451a03" stroke-width="12"/>
  </g>
</svg>
`)

const DEMO_EMBER_FORGE_SVG = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="ebg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#2c130c"/>
      <stop offset="100%" stop-color="#120907"/>
    </linearGradient>
    <linearGradient id="flame" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="45%" stop-color="#fb923c"/>
      <stop offset="100%" stop-color="#ea580c"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" fill="url(#ebg)"/>
  <circle cx="256" cy="224" r="176" fill="#f97316" fill-opacity="0.16"/>
  <path d="M256 76 C318 148 358 200 342 276 C332 324 294 354 256 354 C208 354 170 318 170 264 C170 218 198 182 216 156 C214 190 232 206 238 206 C230 164 240 116 256 76 Z" fill="url(#flame)"/>
  <path d="M122 332 H390 L356 382 H156 Z" fill="#52525b" stroke="#18181b" stroke-width="10" stroke-linejoin="round"/>
  <rect x="190" y="382" width="132" height="42" rx="6" fill="#3f3f46" stroke="#18181b" stroke-width="10"/>
  <rect x="148" y="424" width="216" height="30" rx="8" fill="#71717a" stroke="#18181b" stroke-width="10"/>
</svg>
`)

export function buildDemoIconAssets(): IconAsset[] {
  const pixel16Url = createPixelArt16DataUrl()

  return [
    {
      id: 'demo-aether',
      name: 'aether-core.png',
      src: DEMO_AETHER_CORE_SVG,
      mediaType: 'image',
      isDemo: true,
      diagnostics: {
        width: 512,
        height: 512,
        aspectRatio: 1,
        isSquare: true,
        fileSizeBytes: 42800,
        mimeType: 'image/svg+xml',
        hasTransparency: false,
        hasTransparentCorners: false,
        isAutoPixelatedOnModrinth: false,
        dominantColor: '#38bdf8',
      },
    },
    {
      id: 'demo-blade',
      name: 'voxel-blade-alpha.png',
      src: DEMO_VOXEL_BLADE_TRANSPARENT_SVG,
      mediaType: 'image',
      isDemo: true,
      diagnostics: {
        width: 512,
        height: 512,
        aspectRatio: 1,
        isSquare: true,
        fileSizeBytes: 28400,
        mimeType: 'image/svg+xml',
        hasTransparency: true,
        hasTransparentCorners: true,
        isAutoPixelatedOnModrinth: false,
        dominantColor: '#1bd96a',
      },
    },
    {
      id: 'demo-ember',
      name: 'ember-forge.png',
      src: DEMO_EMBER_FORGE_SVG,
      mediaType: 'image',
      isDemo: true,
      diagnostics: {
        width: 512,
        height: 512,
        aspectRatio: 1,
        isSquare: true,
        fileSizeBytes: 51200,
        mimeType: 'image/svg+xml',
        hasTransparency: false,
        hasTransparentCorners: false,
        isAutoPixelatedOnModrinth: false,
        dominantColor: '#f97316',
      },
    },
    {
      id: 'demo-pixel16',
      name: 'bitcraft-16x16.png',
      src: pixel16Url || DEMO_AETHER_CORE_SVG,
      mediaType: 'image',
      isDemo: true,
      diagnostics: {
        width: 16,
        height: 16,
        aspectRatio: 1,
        isSquare: true,
        fileSizeBytes: 642,
        mimeType: 'image/png',
        hasTransparency: true,
        hasTransparentCorners: true,
        isAutoPixelatedOnModrinth: true,
        dominantColor: '#22d3ee',
      },
    },
  ]
}

export const DEFAULT_MOD_METADATA: ModMetadata = {
  title: 'Aetherian Artifacts',
  author: 'denis_dev',
  summary: 'Добавляет древние реликвии, кристаллы резонанса и новые механики крафта в стиле ванильного Minecraft.',
  downloads: '148.2K',
  followers: '3,412',
  updatedLabel: '2 days ago',
  loaders: ['Fabric', 'NeoForge'],
  categories: ['Adventure', 'Magic', 'Equipment'],
  environment: 'Client & server',
}

function makeNeighborIcon(bg1: string, bg2: string, accent: string, shape: 'hex' | 'gear' | 'leaf' | 'book' | 'spark'): string {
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
    summary: 'Modern rendering pipeline and chunk optimizer that dramatically boosts frame rates and reduces micro-stutter.',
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
    summary: 'Kinetic machinery, rotational automation, brass contraptions and modular factory blueprints for survival.',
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
    summary: 'Over 45 handcrafted overworld biomes with custom flora, ambient wildlife, and subtle terrain improvements.',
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
    summary: 'Modular spellcrafting, enchanting altars, and boss encounters integrated smoothly into vanilla progression.',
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
    summary: 'Smooth handheld torches, glowing projectiles, and colored light emission without requiring external shaders.',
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

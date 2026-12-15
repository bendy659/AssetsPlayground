function svgUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`
}

function makeThumb16x9(c1: string, c2: string, accent: string, tag: string): string {
  return svgUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="100%" stop-color="${c2}"/>
        </linearGradient>
      </defs>
      <rect width="640" height="360" fill="url(#bg)"/>
      <circle cx="490" cy="120" r="150" fill="${accent}" fill-opacity="0.22"/>
      <polygon points="90,280 210,120 330,280" fill="${accent}" fill-opacity="0.3"/>
      <rect x="44" y="42" width="136" height="34" rx="8" fill="#000000" fill-opacity="0.45"/>
      <text x="62" y="65" fill="#ffffff" font-family="Arial, sans-serif" font-weight="800" font-size="16">${tag}</text>
    </svg>
  `)
}

function makeShort9x16(c1: string, c2: string, accent: string, label: string): string {
  return svgUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="360" height="640" viewBox="0 0 360 640">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="100%" stop-color="${c2}"/>
        </linearGradient>
      </defs>
      <rect width="360" height="640" fill="url(#bg)"/>
      <circle cx="180" cy="240" r="120" fill="${accent}" fill-opacity="0.28"/>
      <rect x="42" y="476" width="276" height="58" rx="14" fill="#000000" fill-opacity="0.45"/>
      <text x="180" y="512" text-anchor="middle" fill="#ffffff" font-family="Arial, sans-serif" font-weight="800" font-size="22">${label}</text>
    </svg>
  `)
}

function makeCircleAvatar(bg: string, fg: string, letter: string): string {
  return svgUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
      <rect width="128" height="128" fill="${bg}"/>
      <circle cx="64" cy="64" r="46" fill="${fg}" fill-opacity="0.18"/>
      <text x="64" y="79" text-anchor="middle" fill="${fg}" font-family="Arial, sans-serif" font-weight="900" font-size="48">${letter}</text>
    </svg>
  `)
}

export interface NeighborYouTubeVideo {
  id: string
  title: string
  channel: string
  views: string
  age: string
  duration: string
  thumbSrc: string
  avatarSrc: string
  verified?: boolean
}

export interface NeighborYouTubeShort {
  id: string
  title: string
  views: string
  thumbSrc: string
}

export const NEIGHBOR_YT_VIDEOS: NeighborYouTubeVideo[] = [
  {
    id: 'yt-n1',
    title: 'Я переписал рендер чанков с нуля — +240 FPS в Minecraft 1.21',
    channel: 'VoxelCraft Lab',
    views: '412 тыс. просмотров',
    age: '5 дней назад',
    duration: '16:42',
    thumbSrc: makeThumb16x9('#0f2922', '#09111a', '#1bd96a', 'BENCHMARK'),
    avatarSrc: makeCircleAvatar('#064e3b', '#34d399', 'V'),
    verified: true,
  },
  {
    id: 'yt-n2',
    title: 'Как сделать идеальный пиксель-арт и визуальный стиль для мода',
    channel: 'PixelForge Studio',
    views: '189 тыс. просмотров',
    age: '2 недели назад',
    duration: '22:15',
    thumbSrc: makeThumb16x9('#2e1065', '#0f172a', '#c084fc', 'ART GUIDE'),
    avatarSrc: makeCircleAvatar('#3b0764', '#d8b4fe', 'P'),
    verified: true,
  },
  {
    id: 'yt-n3',
    title: 'Топ-10 механик из инди-игр, которые ломают ожидания игроков',
    channel: 'GameDesign Hub',
    views: '95 тыс. просмотров',
    age: '3 дня назад',
    duration: '11:08',
    thumbSrc: makeThumb16x9('#431407', '#18181b', '#fb923c', 'DEVLOG'),
    avatarSrc: makeCircleAvatar('#7c2d12', '#fdba74', 'G'),
  },
  {
    id: 'yt-n4',
    title: 'Ночной саунд-дизайн и шейдеры: делаем атмосферу за 1 час',
    channel: 'LumenFX',
    views: '63 тыс. просмотров',
    age: '1 неделю назад',
    duration: '18:34',
    thumbSrc: makeThumb16x9('#0c4a6e', '#090d16', '#38bdf8', 'SHADERS'),
    avatarSrc: makeCircleAvatar('#0c4a6e', '#7dd3fc', 'L'),
  },
  {
    id: 'yt-n5',
    title: 'Разбор UI/UX лучших игровых лаунчеров 2026 года',
    channel: 'Interface Craft',
    views: '230 тыс. просмотров',
    age: '4 дня назад',
    duration: '14:50',
    thumbSrc: makeThumb16x9('#1f2937', '#09090b', '#f43f5e', 'UI REVIEW'),
    avatarSrc: makeCircleAvatar('#881337', '#fda4af', 'I'),
    verified: true,
  },
]

export const NEIGHBOR_YT_SHORTS: NeighborYouTubeShort[] = [
  {
    id: 'yts-1',
    title: 'Скрытая фишка шейдера за 15 секунд',
    views: '1,2 млн просмотров',
    thumbSrc: makeShort9x16('#0f172a', '#1e3a8a', '#38bdf8', '15 SEC'),
  },
  {
    id: 'yts-2',
    title: 'До / После редизайна иконки мода',
    views: '482 тыс. просмотров',
    thumbSrc: makeShort9x16('#1e1b4b', '#312e81', '#a78bfa', 'BEFORE/AFTER'),
  },
  {
    id: 'yts-3',
    title: 'Баг физики, который оставили в релизе',
    views: '890 тыс. просмотров',
    thumbSrc: makeShort9x16('#3f1d0b', '#1c1917', '#fb923c', 'PHYSICS'),
  },
  {
    id: 'yts-4',
    title: 'Генерация данжа в реальном времени',
    views: '310 тыс. просмотров',
    thumbSrc: makeShort9x16('#052e16', '#0f172a', '#34d399', 'WORLDGEN'),
  },
]

export interface NeighborDiscordUser {
  id: string
  name: string
  roleColor: string
  status: 'online' | 'idle' | 'dnd' | 'offline'
  activity?: string
  avatarSrc: string
  message?: string
  time?: string
}

export const NEIGHBOR_DISCORD_USERS: NeighborDiscordUser[] = [
  {
    id: 'dc-u1',
    name: 'Mila_Art',
    roleColor: '#f47fff',
    status: 'online',
    activity: 'Рисует в Aseprite',
    avatarSrc: makeCircleAvatar('#4a044e', '#f0abfc', 'M'),
    message: 'О, новая иконка реально круто читается даже в 40px! Контраст стал намного чище.',
    time: 'Сегодня, в 16:08',
  },
  {
    id: 'dc-u2',
    name: 'KiraDev',
    roleColor: '#38bdf8',
    status: 'idle',
    activity: 'Visual Studio Code',
    avatarSrc: makeCircleAvatar('#0c4a6e', '#7dd3fc', 'K'),
    message: 'Залил билд v1.4.2 на тест, глянь как обрезается круг в списке участников справа 👀',
    time: 'Сегодня, в 16:11',
  },
  {
    id: 'dc-u3',
    name: 'ForgeBot',
    roleColor: '#5865f2',
    status: 'online',
    activity: 'Следит за сборками',
    avatarSrc: makeCircleAvatar('#1e1b4b', '#818cf8', 'B'),
  },
  {
    id: 'dc-u4',
    name: 'VexShadow',
    roleColor: '#f59e0b',
    status: 'dnd',
    activity: 'В игре Minecraft',
    avatarSrc: makeCircleAvatar('#451a03', '#fcd34d', 'V'),
  },
  {
    id: 'dc-u5',
    name: 'Nori',
    roleColor: '#949ba4',
    status: 'offline',
    avatarSrc: makeCircleAvatar('#1f2937', '#9ca3af', 'N'),
  },
]

export interface NeighborTelegramChat {
  id: string
  title: string
  isChannel: boolean
  lastMessage: string
  time: string
  unread?: number
  muted?: boolean
  avatarSrc: string
}

export const NEIGHBOR_TG_CHATS: NeighborTelegramChat[] = [
  {
    id: 'tg-c1',
    title: 'ModDev News',
    isChannel: true,
    lastMessage: 'Вышел снапшот 26w14a: новые шейдеры и API для частиц',
    time: '16:10',
    unread: 3,
    avatarSrc: makeCircleAvatar('#0c4a6e', '#38bdf8', 'M'),
  },
  {
    id: 'tg-c2',
    title: 'Design Critique',
    isChannel: false,
    lastMessage: 'Алексей: зацените новый вариант превью для канала',
    time: '15:48',
    unread: 12,
    muted: true,
    avatarSrc: makeCircleAvatar('#3b0764', '#c084fc', 'D'),
  },
  {
    id: 'tg-c3',
    title: 'Pixel Art Daily',
    isChannel: true,
    lastMessage: 'Подборка изометрических иконок 32×32 для RPG',
    time: '14:22',
    avatarSrc: makeCircleAvatar('#064e3b', '#34d399', 'P'),
  },
  {
    id: 'tg-c4',
    title: 'Команда релиза',
    isChannel: false,
    lastMessage: 'Собрали changelog, ждём финальную аватарку',
    time: '12:05',
    avatarSrc: makeCircleAvatar('#7c2d12', '#fb923c', 'К'),
  },
  {
    id: 'tg-c5',
    title: 'Избранное',
    isChannel: false,
    lastMessage: 'icon-final-v3.png',
    time: 'Вчера',
    avatarSrc: makeCircleAvatar('#1d4ed8', '#93c5fd', '★'),
  },
]

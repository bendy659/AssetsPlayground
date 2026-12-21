interface Env {
  SHARES: KVNamespace
}

const ALLOWED_TTL_DAYS = new Set([1, 7, 30])
const DEFAULT_TTL_DAYS = 1
const MAX_BODY_BYTES = 12 * 1024 * 1024 // 12 MiB
const ID_ALPHABET = '23456789abcdefghjkmnpqrstuvwxyz' // без 0/O/1/I/l для читаемости
const ID_LENGTH = 8

function isAllowedOrigin(origin: string | null): boolean {
  if (!origin) return false
  if (origin === 'https://bendy659.github.io') return true
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) return true
  return false
}

function getCorsHeaders(origin: string | null): Record<string, string> {
  const allowedOrigin = isAllowedOrigin(origin) ? origin! : 'https://bendy659.github.io'
  return {
    'Access-Control-Allow-Origin': allowedOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  }
}

function jsonResponse(
  body: unknown,
  origin: string | null,
  status = 200,
  extraHeaders?: Record<string, string>,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...getCorsHeaders(origin),
      ...extraHeaders,
    },
  })
}

function generateShareId(): string {
  const bytes = new Uint8Array(ID_LENGTH)
  crypto.getRandomValues(bytes)
  let id = ''
  for (let i = 0; i < ID_LENGTH; i++) {
    id += ID_ALPHABET[bytes[i] % ID_ALPHABET.length]
  }
  return id
}

function isValidShareId(id: string): boolean {
  return /^[a-z0-9]{6,16}$/i.test(id)
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get('Origin')

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: getCorsHeaders(origin) })
    }

    const url = new URL(request.url)
    const path = url.pathname.replace(/\/+$/, '')

    if (request.method === 'GET' && path === '/api/health') {
      return jsonResponse({ ok: true, allowedTtlDays: [1, 7, 30] }, origin)
    }

    if (request.method === 'POST' && path === '/api/shares') {
      if (origin && !isAllowedOrigin(origin)) {
        return jsonResponse({ error: 'Запрещённый источник запроса.' }, origin, 403)
      }

      const contentLengthHeader = request.headers.get('content-length')
      if (contentLengthHeader) {
        const declaredSize = Number(contentLengthHeader)
        if (Number.isFinite(declaredSize) && declaredSize > MAX_BODY_BYTES) {
          return jsonResponse({ error: 'Сцена слишком большая (лимит 12 MiB).' }, origin, 413)
        }
      }

      const rawBody = await request.text()
      const actualSize = new TextEncoder().encode(rawBody).byteLength
      if (actualSize === 0) {
        return jsonResponse({ error: 'Пустой пресет.' }, origin, 400)
      }
      if (actualSize > MAX_BODY_BYTES) {
        return jsonResponse({ error: 'Сцена слишком большая (лимит 12 MiB).' }, origin, 413)
      }

      const trimmed = rawBody.trim()
      const looksValid =
        trimmed.startsWith('{') ||
        /^(platform|theme|title|description|author|icon|banner|image)\s*[:=]/im.test(trimmed)
      if (!looksValid) {
        return jsonResponse({ error: 'Некорректный формат пресета.' }, origin, 400)
      }

      // Generate a unique ID (retry up to 3 times on collision)
      let id = ''
      for (let attempt = 0; attempt < 3; attempt++) {
        const candidate = generateShareId()
        const existing = await env.SHARES.get(candidate)
        if (existing === null) {
          id = candidate
          break
        }
      }
      if (!id) {
        return jsonResponse({ error: 'Не удалось сгенерировать ID, попробуйте ещё раз.' }, origin, 500)
      }

      const rawTtl = Number(url.searchParams.get('ttl'))
      const ttlDays = ALLOWED_TTL_DAYS.has(rawTtl) ? rawTtl : DEFAULT_TTL_DAYS
      const ttlSeconds = ttlDays * 60 * 60 * 24

      await env.SHARES.put(id, rawBody, { expirationTtl: ttlSeconds })

      return jsonResponse({ id, expiresInDays: ttlDays }, origin, 201)
    }

    if (request.method === 'GET' && path.startsWith('/api/shares/')) {
      const id = path.slice('/api/shares/'.length)
      if (!isValidShareId(id)) {
        return jsonResponse({ error: 'Некорректный ID ссылки.' }, origin, 400)
      }

      const stored = await env.SHARES.get(id)
      if (stored === null) {
        return jsonResponse({ error: 'Ссылка не найдена или истёк срок хранения.' }, origin, 404)
      }

      return new Response(stored, {
        status: 200,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'public, max-age=3600',
          ...getCorsHeaders(origin),
        },
      })
    }

    return jsonResponse({ error: 'Not found' }, origin, 404)
  },
}

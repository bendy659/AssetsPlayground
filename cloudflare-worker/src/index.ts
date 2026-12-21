interface Env {
  SHARES: KVNamespace
}

const ALLOWED_TTL_DAYS = new Set([1, 7, 30])
const DEFAULT_TTL_DAYS = 1
const MAX_BODY_BYTES = 12 * 1024 * 1024 // 12 MiB
const ID_ALPHABET = '23456789abcdefghjkmnpqrstuvwxyz' // без 0/O/1/I/l для читаемости
const ID_LENGTH = 8

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Max-Age': '86400',
}

function jsonResponse(body: unknown, status = 200, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...CORS_HEADERS,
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
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS })
    }

    const url = new URL(request.url)
    const path = url.pathname.replace(/\/+$/, '')

    if (request.method === 'GET' && path === '/api/health') {
      return jsonResponse({ ok: true, allowedTtlDays: [1, 7, 30] })
    }

    if (request.method === 'POST' && path === '/api/shares') {
      const contentLengthHeader = request.headers.get('content-length')
      if (contentLengthHeader) {
        const declaredSize = Number(contentLengthHeader)
        if (Number.isFinite(declaredSize) && declaredSize > MAX_BODY_BYTES) {
          return jsonResponse({ error: 'Сцена слишком большая (лимит 12 MiB).' }, 413)
        }
      }

      const rawBody = await request.text()
      const actualSize = new TextEncoder().encode(rawBody).byteLength
      if (actualSize === 0) {
        return jsonResponse({ error: 'Пустой пресет.' }, 400)
      }
      if (actualSize > MAX_BODY_BYTES) {
        return jsonResponse({ error: 'Сцена слишком большая (лимит 12 MiB).' }, 413)
      }

      const trimmed = rawBody.trim()
      const looksValid =
        trimmed.startsWith('{') ||
        /^(platform|theme|title|description|author|icon|banner|image)\s*[:=]/im.test(trimmed)
      if (!looksValid) {
        return jsonResponse({ error: 'Некорректный формат пресета.' }, 400)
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
        return jsonResponse({ error: 'Не удалось сгенерировать ID, попробуйте ещё раз.' }, 500)
      }

      const rawTtl = Number(url.searchParams.get('ttl'))
      const ttlDays = ALLOWED_TTL_DAYS.has(rawTtl) ? rawTtl : DEFAULT_TTL_DAYS
      const ttlSeconds = ttlDays * 60 * 60 * 24

      await env.SHARES.put(id, rawBody, { expirationTtl: ttlSeconds })

      return jsonResponse({ id, expiresInDays: ttlDays }, 201)
    }

    if (request.method === 'GET' && path.startsWith('/api/shares/')) {
      const id = path.slice('/api/shares/'.length)
      if (!isValidShareId(id)) {
        return jsonResponse({ error: 'Некорректный ID ссылки.' }, 400)
      }

      const stored = await env.SHARES.get(id)
      if (stored === null) {
        return jsonResponse({ error: 'Ссылка не найдена или истёк срок хранения.' }, 404)
      }

      return new Response(stored, {
        status: 200,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'public, max-age=3600',
          ...CORS_HEADERS,
        },
      })
    }

    return jsonResponse({ error: 'Not found' }, 404)
  },
}

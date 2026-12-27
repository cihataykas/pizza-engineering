/**
 * Serves the voice files and counts what is watched. Everything else is a plain file and never comes here.
 *
 * Cloudflare answers every request for a file with the whole file. A browser that wants to jump inside a
 * sound asks for a part of it (a Range), and without that part it cannot move, or in Safari not even play.
 */
interface Env {
  ASSETS: { fetch: (request: Request) => Promise<Response> }
  COUNTS?: { writeDataPoint: (point: { indexes: string[]; blobs: string[]; doubles: number[] }) => void }
}

/** The first and last byte of "bytes=0-99", "bytes=100-" or "bytes=-100". */
export function parseRange(header: string | null, size: number): [first: number, last: number] | 'outside' | undefined {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header ?? '')
  if (!match) return undefined
  const [, from, to] = match
  if (!from && !to) return undefined
  const first = from ? Number(from) : Math.max(0, size - Number(to))
  const last = from && to ? Math.min(Number(to), size - 1) : size - 1
  if (from && to && Number(to) < first) return undefined
  return first >= size ? 'outside' : [first, last]
}

/** The store of files can fail for a moment, mostly right after a deploy. Then ask again. */
async function getFile(request: Request, env: Env): Promise<Response> {
  for (const pause of [100, 400]) {
    const answer = await env.ASSETS.fetch(request).catch(() => undefined)
    if (answer && answer.status < 500) return answer
    await answer?.body?.cancel()
    await new Promise((resolve) => setTimeout(resolve, pause))
  }
  return env.ASSETS.fetch(request)
}

const happenings = ['videos', 'play', 'finish', 'github', 'x']

/**
 * Adds one line to the counts: what happened, in which episode, in which language and country. No address,
 * no cookie, nothing about the person. How to read the counts is in README.md.
 */
async function countOne(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') return new Response(null, { status: 405, headers: { Allow: 'POST' } })
  if (request.headers.get('Origin') !== new URL(request.url).origin) return new Response(null, { status: 403 })
  const text = await request.text()
  const { what, lang, path } = await Promise.resolve(text.length < 200 ? text : '').then(JSON.parse).catch(() => ({})) ?? {}
  const known = happenings.includes(what) && /^[a-z]{2}$/.test(lang) && /^([a-z-]+\/[a-z\d-]+)?$/.test(path)
  if (!known) return new Response(null, { status: 400 })
  const country = (request as { cf?: { country?: string } }).cf?.country ?? ''
  env.COUNTS?.writeDataPoint({ indexes: [path || what], blobs: [what, path, lang, country], doubles: [1] })
  return new Response(null, { status: 204 })
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (new URL(request.url).pathname === '/count') return countOne(request, env)
    const whole = await getFile(request, env)
    if (whole.status !== 200) return whole

    const headers = new Headers(whole.headers)
    headers.set('Accept-Ranges', 'bytes')
    const wanted = request.method === 'GET' ? request.headers.get('Range') : null
    // If-Range: the browser has a part already, and wants more of it only if the file is still the same.
    const known = request.headers.get('If-Range')
    if (!wanted || (known && known !== headers.get('ETag'))) return new Response(whole.body, { headers })

    // Players first ask for "everything from the start". That needs no copy in memory.
    const size = Number(headers.get('Content-Length'))
    if (wanted === 'bytes=0-' && size > 0) {
      headers.set('Content-Range', `bytes 0-${size - 1}/${size}`)
      return new Response(whole.body, { status: 206, headers })
    }

    const bytes = await whole.arrayBuffer()
    const range = parseRange(wanted, bytes.byteLength)
    if (!range) return new Response(bytes, { headers })
    if (range === 'outside') {
      return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${bytes.byteLength}` } })
    }
    const [first, last] = range
    headers.set('Content-Range', `bytes ${first}-${last}/${bytes.byteLength}`)
    headers.set('Content-Length', String(last - first + 1))
    return new Response(bytes.slice(first, last + 1), { status: 206, headers })
  },
}

/**
 * Serves the voice files. Everything else is a plain file and never comes here.
 *
 * Cloudflare answers every request for a file with the whole file. A browser that wants to jump inside a
 * sound asks for a part of it (a Range), and without that part it cannot move, or in Safari not even play.
 */
interface Env {
  ASSETS: { fetch: (request: Request) => Promise<Response> }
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

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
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

import { describe, expect, it } from 'vitest'
import worker, { parseRange } from './index'

const file = (status = 200) => ({
  ASSETS: { fetch: async () => new Response(status === 200 ? '0123456789' : 'no', { status, headers: { ETag: '"a"' } }) },
})
const get = (headers: Record<string, string> = {}, status?: number) =>
  worker.fetch(new Request('https://pizza.test/voice/backend/api.mp3', { headers }), file(status))

describe('parseRange', () => {
  it.each([
    ['bytes=0-', [0, 9]],
    ['bytes=2-4', [2, 4]],
    ['bytes=4-99', [4, 9]],
    ['bytes=-3', [7, 9]],
    ['bytes=-99', [0, 9]],
    ['bytes=10-', 'outside'],
    ['bytes=-0', 'outside'],
    ['bytes=4-2', undefined],
    ['bytes=-', undefined],
    ['bytes=0-1,4-5', undefined],
    [null, undefined],
  ])('reads %s', (header, range) => expect(parseRange(header, 10)).toEqual(range))
})

describe('the voice files', () => {
  it('sends the whole file and says that parts are possible', async () => {
    const answer = await get()
    expect([answer.status, answer.headers.get('Accept-Ranges'), await answer.text()]).toEqual([200, 'bytes', '0123456789'])
  })

  it('sends only the part that was asked for', async () => {
    const answer = await get({ Range: 'bytes=2-4' })
    expect([answer.status, answer.headers.get('Content-Range'), await answer.text()]).toEqual([206, 'bytes 2-4/10', '234'])
  })

  it('sends the whole file when it changed since the last part', async () => {
    expect((await get({ Range: 'bytes=2-4', 'If-Range': '"old"' })).status).toBe(200)
    expect((await get({ Range: 'bytes=2-4', 'If-Range': '"a"' })).status).toBe(206)
  })

  it('refuses a part after the end', async () => {
    const answer = await get({ Range: 'bytes=10-' })
    expect([answer.status, answer.headers.get('Content-Range')]).toEqual([416, 'bytes */10'])
  })

  it('asks again when the store of files fails for a moment', async () => {
    let asked = 0
    const shaky = { ASSETS: { fetch: async () => new Response('0123456789', { status: ++asked < 3 ? 503 : 200 }) } }
    const answer = await worker.fetch(new Request('https://pizza.test/voice/a.mp3'), shaky)
    expect([asked, answer.status, await answer.text()]).toEqual([3, 200, '0123456789'])
  })

  it('sends everything from the start without reading it first', async () => {
    const known = { ASSETS: { fetch: async () => new Response('0123456789', { headers: { 'Content-Length': '10' } }) } }
    const answer = await worker.fetch(new Request('https://pizza.test/voice/a.mp3', { headers: { Range: 'bytes=0-' } }), known)
    expect([answer.status, answer.headers.get('Content-Range'), await answer.text()]).toEqual([206, 'bytes 0-9/10', '0123456789'])
  })

  it('passes a missing file on', async () => expect((await get({ Range: 'bytes=0-' }, 404)).status).toBe(404))
})

describe('the counter', () => {
  const send = async (body: string, origin = 'https://pizza.test', method = 'POST') => {
    const points: unknown[] = []
    const request = new Request('https://pizza.test/count', { method, headers: { Origin: origin }, ...(method === 'POST' && { body }) })
    const { status } = await worker.fetch(request, { ...file(), COUNTS: { writeDataPoint: (point) => points.push(point) } })
    return { status, points }
  }
  const play = JSON.stringify({ what: 'play', lang: 'tr', path: 'backend/cache' })

  it('writes down what happened, and nothing about who', async () => {
    expect(await send(play)).toEqual({
      status: 204,
      points: [{ indexes: ['backend/cache'], blobs: ['play', 'backend/cache', 'tr', ''], doubles: [1] }],
    })
  })

  it('counts an episode with a number in its address', async () =>
    expect((await send(play.replace('backend/cache', 'internet/http2-http3'))).status).toBe(204))

  it.each([
    ['another site', play, 'https://other.test', 'POST', 403],
    ['a plain visit', play, undefined, 'GET', 405],
    ['something unknown', '{"what":"dance","lang":"tr","path":""}', undefined, 'POST', 400],
    ['a strange path', '{"what":"play","lang":"tr","path":"<b>"}', undefined, 'POST', 400],
    ['missing parts', '{"what":"play"}', undefined, 'POST', 400],
    ['not JSON', 'hello', undefined, 'POST', 400],
    ['null', 'null', undefined, 'POST', 400],
    ['a long text', play + ' '.repeat(300), undefined, 'POST', 400],
  ])('does not count %s', async (_, body, origin, method, status) =>
    expect(await send(body, origin, method)).toEqual({ status, points: [] }))
})

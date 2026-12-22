import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { catalog, playlist } from './catalog'
import voice from '../player/voice.json'

const tracks = Object.keys(import.meta.glob('/public/voice/**/*.mp3'))

/** These run for every episode, so a new one is covered as soon as it is listed. */
describe.each(playlist)('$path', ({ path, episode }) => {
  const { script, Scene } = episode

  it('gives people time to read every line in both languages', () => {
    for (const cue of script.cues) {
      for (const line of Object.values(cue.text)) {
        const pace = line.length / (cue.end - cue.start)
        expect(pace, `${cue.id}: "${line}"`).toBeLessThanOrEqual(14)
      }
    }
  })

  it('has an English voice track that matches the script (run `npm run voice` if not)', () => {
    const lines = script.cues.map((cue) => ({ id: cue.id, start: cue.start, text: cue.text.en }))
    expect((voice as Record<string, unknown>)[path]).toEqual(lines)
    expect(tracks).toContain(`/public/voice/${path}.mp3`)
  })

  it('draws every half second without broken numbers', () => {
    for (let time = 0; time <= script.duration; time += 0.5) {
      for (const lang of ['en', 'tr'] as const) {
        const svg = renderToStaticMarkup(<svg><Scene time={time} lang={lang} /></svg>)
        expect(svg, `at ${time}s`).not.toMatch(/NaN|undefined|Infinity/)
      }
    }
  }, 30_000)
})

it('has unique paths', () => {
  const paths = catalog.flatMap((c) => c.concepts.map((x) => `${c.slug}/${x.slug}`))
  expect(new Set(paths).size).toBe(paths.length)
})

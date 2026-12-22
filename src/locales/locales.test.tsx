import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { languages, type Words } from '../engine/language'
import { ui } from '../i18n'
import { playlist } from '../episodes/catalog'
import { loadLanguage, type Translation } from './load'

const files = import.meta.glob<Translation>('./*/*/*.json', { eager: true, import: 'default' })
const translated = languages.map((language) => language.code).filter((code) => code !== 'en' && code !== 'tr')

/** Letters per second that people can read. One Chinese or Japanese character says more. */
const pace = (lang: string) => (lang === 'zh' ? 7 : lang === 'ja' ? 9 : 17)
const letters = (text: string) => text.replace(/\p{Mn}/gu, '').length

/** What has to stay the same: the places for values, and how many parts a text or a list has. */
const shape = (words: Words) =>
  Object.fromEntries(Object.entries(words).map(([key, value]) => {
    const text = Array.isArray(value) ? value.join() : value
    return [key, {
      values: text.match(/\{\w+\}/g)?.sort(),
      list: Array.isArray(value) ? value.length : ['days', 'short'].includes(key) ? text.split(',').length : 1,
    }]
  }))

describe.each(translated)('%s', (lang) => {
  it('has a file for every episode and no other files', () => {
    const found = Object.keys(files).filter((file) => file.startsWith(`./${lang}/`)).sort()
    expect(found).toEqual(playlist.map((entry) => `./${lang}/${entry.path}.json`).sort())
  })

  it.each(playlist)('$path', async ({ path, episode }) => {
    const file = files[`./${lang}/${path}.json`]!
    expect(Object.keys(file).sort()).toEqual(['chapters', 'code', 'lines', 'question', 'words'])
    expect(file.question).toBeTruthy()
    expect(file.code).toHaveLength(episode.code.length)
    expect(file.chapters).toHaveLength(episode.script.chapters.length)
    expect(Object.keys(file.lines)).toEqual(episode.script.cues.map((cue) => cue.id))
    expect(shape(file.words)).toEqual(shape(episode.words.en))
    for (const cue of episode.script.cues) {
      const line = file.lines[cue.id]!
      expect(letters(line) / (cue.end - cue.start), `${cue.id}: "${line}"`).toBeLessThanOrEqual(pace(lang))
    }

    await loadLanguage(lang)
    for (const cue of episode.script.cues) {
      const time = cue.start + (cue.end - cue.start) * 0.75
      const svg = renderToStaticMarkup(<svg><episode.Scene time={time} lang={lang} /></svg>)
      expect(svg, `at ${time}s`).not.toMatch(/NaN|undefined|Infinity/)
    }
  })

  it('has every text of the page', () => {
    expect(Object.keys(ui[lang]).sort()).toEqual(Object.keys(ui.en).sort())
  })
})

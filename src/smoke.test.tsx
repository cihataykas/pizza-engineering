// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import shell from '../index.html?raw'
import { readAddress } from './address'
import { App, startPath } from './App'
import { languages } from './engine/language'
import { catalog, playlist } from './episodes/catalog'
import { categoryIcons, icons } from './nav/icons'
import { makePages } from './pages'
import voice from './player/voice.json'
import { sound } from './sound/kit'

// A busy computer is no reason to fail.
vi.setConfig({ testTimeout: 30_000 })

const voices = Object.keys(import.meta.glob('/public/voice/**/*.mp3'))
const translations = Object.keys(import.meta.glob('./locales/*/*/*.json'))

it('has every category, and every topic has an episode, an icon, a voice and its translations', () => {
  expect(catalog.map((category) => category.title)).toEqual([
    'Algorithms', 'Data Structures', 'Math', 'Software Engineering', 'Internet', 'JavaScript', 'Frontend', 'React', 'Mobile', 'Swift', 'iOS', 'Android', 'Backend', 'Node.js', '.NET', 'DevOps', 'Data Science & ML', 'AI Engineering',
  ])
  expect(new Set(playlist.map((entry) => entry.path)).size).toBe(catalog.flatMap((category) => category.concepts).length)
  for (const { path, category, concept, episode } of playlist) {
    expect(categoryIcons[category.slug] && icons[concept.slug], path).toBeDefined()
    expect(voices).toContain(`/public/voice/${path}.mp3`)
    // If this fails, an English line has changed: run `npm run voice`.
    expect((voice as Record<string, unknown>)[path]).toEqual(episode.script.cues.map(({ id, start, text }) => ({ id, start, text: text.en })))
    for (const { code } of languages) {
      if (code !== 'en' && code !== 'tr') expect(translations).toContain(`./locales/${code}/${path}.json`)
    }
  }
})

it('can draw every episode', () => {
  for (const { path, episode } of playlist) {
    const picture = renderToStaticMarkup(<svg><episode.Scene time={episode.script.duration / 2} lang="en" /></svg>)
    expect(picture, path).not.toMatch(/NaN|undefined|Infinity/)
  }
})

it('has every sound effect inside its episode', () => {
  for (const { path, episode } of playlist) {
    for (const { at, name } of episode.sounds ?? []) {
      expect(at >= 0 && at < episode.script.duration, `${path} ${name} ${at}`).toBe(true)
      expect(sound(name).every(Number.isFinite), name).toBe(true)
    }
  }
})

it('makes a page for every topic in every language', async () => {
  const pages = await makePages(shell)
  expect(pages.get('_redirects')).toContain('/tr/software-engineering/big-o /tr/algorithms/big-o 301\n')
  for (const { code } of languages) {
    for (const { path } of playlist) expect(pages.has(code === 'en' ? `${path}.html` : `${code}/${path}.html`)).toBe(true)
  }
})

let root: Root
const page = () => document.body
const click = (element: Element | null | undefined) => act(async () => (element as HTMLElement).click())
const open = async (url: string) => {
  history.replaceState(null, '', url)
  const { lang = 'en', path } = readAddress(location)
  await act(async () => root.render(<App startLang={lang} start={startPath(path)} />))
}
const showing = () => [location.pathname, page().querySelector('main h1')?.textContent]

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.stubGlobal('scrollTo', () => {})
  // Nothing moves here: the tests only look at what opens.
  vi.stubGlobal('requestAnimationFrame', () => 0)
  localStorage.clear()
  root = createRoot(page().appendChild(document.createElement('div')))
})
afterEach(async () => {
  await act(async () => root.unmount())
  page().replaceChildren()
})

it('shows the letter once, and then the episodes', async () => {
  await open('/')
  expect(page().querySelector('.intro')).not.toBeNull()
  await click(page().querySelector('.actions button'))
  expect(showing()).toEqual(['/algorithms/algorithm', 'Algorithm'])
  expect(startPath('')).toBe('algorithms/algorithm')
})

it('opens the topic that was clicked, in every category', async () => {
  await open('/algorithms/algorithm')
  for (const category of catalog) {
    const section = page().querySelector(`section[data-category="${category.slug}"]`)!
    const title = section.querySelector('h2 button')!
    if (title.getAttribute('aria-expanded') === 'false') await click(title)
    const topic = category.concepts[1]!
    await click(section.querySelector(`a[href="/${category.slug}/${topic.slug}"]`))
    expect(showing()).toEqual([`/${category.slug}/${topic.slug}`, topic.title])
  }
})

it('opens a link to a topic in its language, also an old one, and goes on to the next', async () => {
  await open('/tr/backend/cache')
  expect(showing()).toEqual(['/tr/backend/cache', 'Cache'])
  expect(document.documentElement.lang).toBe('tr')
  await click(page().querySelector('.controls button:nth-child(3)'))
  expect(showing()).toEqual(['/tr/backend/concurrency', 'Concurrency'])
  expect(readAddress({ pathname: '/', hash: '#/backend/cache' }).path).toBe('backend/cache')
  expect(readAddress({ pathname: '/tr/software-engineering/big-o', hash: '' })).toEqual({ lang: 'tr', path: 'algorithms/big-o' })
})

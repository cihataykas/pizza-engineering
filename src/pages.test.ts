import { beforeAll, expect, it } from 'vitest'
import shell from '../index.html?raw'
import { languages } from './engine/language'
import { playlist } from './episodes/catalog'
import { makePages, SITE } from './pages'

let files: Map<string, string>
beforeAll(async () => {
  files = await makePages(shell)
})
const find = (page: string, pattern: RegExp) => page.match(pattern)?.[1]

it('makes a page for every topic in every language', () => {
  expect(files.size).toBe(languages.length * (playlist.length + 1) + 3)
})

it('gives every page its own title, description and address', () => {
  const pages = [...files].filter(([name]) => name.endsWith('.html') && name !== '404.html')
  const seen = new Set<string>()
  for (const [name, page] of pages) {
    const url = find(page, /rel="canonical" href="([^"]+)"/)!
    expect(url).toBe(name === 'index.html' ? `${SITE}/` : `${SITE}/${name.replace('.html', '')}`)
    expect(page.match(/hreflang=/g)).toHaveLength(languages.length + 1)
    expect(find(page, /name="description" content="([^"]+)"/)!.length, name).toBeGreaterThan(20)
    seen.add(`${find(page, /<html lang="(\w+)"/)} ${find(page, /<title>([^<]+)</)}`)
  }
  expect(seen.size).toBe(pages.length)
})

it('has the words of the episode in the page', () => {
  const { path, episode } = playlist[3]!
  const page = files.get(`tr/${path}.html`)!
  expect(page).toContain(episode.script.cues[0]!.text.tr)
  expect(page).toContain('<html lang="tr" dir="ltr">')
  expect(files.get(`ar/${path}.html`)).toContain('<html lang="ar" dir="rtl">')
})

it('lists every page in the sitemap', () => {
  expect(files.get('sitemap.xml')!.match(/<loc>/g)).toHaveLength(languages.length * (playlist.length + 1))
})

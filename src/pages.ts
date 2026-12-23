/** The ready-made pages for search engines and link previews. tools/site/pages.mjs writes them into dist/. */
import { AUTHOR_X, REPO } from './about'
import { address, moved } from './address'
import { direction, inLang, languages, type Lang } from './engine/language'
import { catalog, playlist, type Entry } from './episodes/catalog'
import { pageDescription, pageTitle } from './head'
import { ui } from './i18n'
import { letter } from './intro/text'
import { loadLanguage } from './locales/load'

export const SITE = 'https://pizzaengineering.cihataykas.com'

const escape = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const list = (items: string[]) => `<ul>${items.map((item) => `<li>${item}</li>`).join('')}</ul>`
const link = (lang: Lang, entry: Entry) =>
  `<a href="${address(lang, entry.path)}">${escape(entry.concept.title)}</a>: ${escape(inLang(entry.concept.question, lang))}`

function head(lang: Lang, entry?: Entry) {
  const title = pageTitle(lang, entry)
  const description = entry ? pageDescription(lang, entry) : letter[lang].body[1]
  const url = SITE + address(lang, entry?.path)
  const author = { '@type': 'Person', name: 'Cihat Aykaş', url: 'https://cihataykas.com', sameAs: [AUTHOR_X] }
  const site = { '@type': 'WebSite', name: 'Pizza Engineering', url: `${SITE}/` }
  const about = entry
    ? {
        '@type': 'LearningResource', name: entry.concept.title, description, url, inLanguage: lang, author, isPartOf: site,
        about: entry.concept.title, educationalLevel: 'Beginner', learningResourceType: 'Animated explanation',
        isAccessibleForFree: true, license: `${REPO}/blob/main/LICENSE-CONTENT.md`, image: `${SITE}/social.png`,
      }
    : { ...site, description, inLanguage: lang, author }
  const meta = (key: 'name' | 'property', values: Record<string, string>) =>
    Object.entries(values).map(([name, value]) => `<meta ${key}="${name}" content="${escape(value)}" />`)

  return [
    `<title>${escape(title)}</title>`,
    ...meta('name', { description }),
    `<link rel="canonical" href="${url}" />`,
    ...languages.map(({ code }) => `<link rel="alternate" hreflang="${code}" href="${SITE}${address(code, entry?.path)}" />`),
    `<link rel="alternate" hreflang="x-default" href="${SITE}${address('en', entry?.path)}" />`,
    ...meta('property', {
      'og:type': entry ? 'article' : 'website', 'og:site_name': 'Pizza Engineering', 'og:title': title, 'og:description': description,
      'og:url': url, 'og:locale': lang, 'og:image': `${SITE}/social.png`, 'og:image:width': '1200', 'og:image:height': '630',
      'og:image:alt': 'A cook waves next to a pizza and a hot oven. Pizza Engineering: software engineering, explained in a pizza shop.',
    }),
    ...meta('name', { 'twitter:card': 'summary_large_image', 'twitter:site': '@cihataykas', 'twitter:creator': '@cihataykas' }),
    `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...about }).replaceAll('<', '\\u003c')}</script>`,
  ].join('\n    ')
}

/** The same words as in the app, for readers that do not run it. The app replaces them. */
function body(lang: Lang, entry?: Entry) {
  if (!entry) {
    const { hello, body, support } = letter[lang]
    return [
      `<h1>Pizza Engineering</h1><p>${escape(ui[lang].tagline)}</p><h2>${escape(hello)}</h2>`,
      ...[...body, support].map((text) => `<p>${escape(text)}</p>`),
      ...catalog.map((category) =>
        `<h2>${escape(category.title)}</h2>${list(playlist.filter((e) => e.category === category).map((e) => link(lang, e)))}`),
    ].join('\n')
  }
  const near = playlist.filter((other) => other.category === entry.category && other !== entry)
  return [
    `<p><a href="${address(lang)}">Pizza Engineering</a></p>`,
    `<h1>${escape(entry.concept.title)}</h1><p>${escape(inLang(entry.concept.question, lang))}</p>`,
    ...entry.episode.script.chapters.map((chapter) =>
      `<h2>${escape(inLang(chapter.title, lang))}</h2><p>${chapter.cues.map((cue) => escape(inLang(cue.text, lang))).join(' ')}</p>`),
    `<h2>${escape(entry.category.title)}</h2>${list(near.map((e) => link(lang, e)))}`,
  ].join('\n')
}

/** Turns the built index.html into one page for every topic in every language. The keys are paths in dist/. */
export async function makePages(shell: string): Promise<Map<string, string>> {
  const put = (page: string, mark: string, text: string) => {
    if (page.split(mark).length !== 2) throw new Error(`index.html must have ${mark} exactly once`)
    return page.replace(mark, () => text)
  }
  const page = (lang: Lang, entry?: Entry, extra = '') => {
    let html = put(shell, '<html lang="en">', `<html lang="${lang}" dir="${direction(lang)}">`)
    html = put(html, '<title>Pizza Engineering</title>', extra + head(lang, entry))
    return put(html, '<!-- words -->', body(lang, entry))
  }

  const files = new Map<string, string>()
  for (const { code } of languages) {
    await loadLanguage(code)
    files.set(code === 'en' ? 'index.html' : `${code}.html`, page(code))
    for (const entry of playlist) files.set(`${address(code, entry.path).slice(1)}.html`, page(code, entry))
  }
  files.set('404.html', page('en', undefined, '<meta name="robots" content="noindex" />\n    '))

  const urls = languages.flatMap(({ code }) => [undefined, ...playlist].map((entry) => SITE + address(code, entry?.path)))
  files.set('sitemap.xml', [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((url) => `<url><loc>${url}</loc></url>`),
    '</urlset>\n',
  ].join('\n'))
  files.set('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)
  // Read by Cloudflare: old addresses of topics that moved.
  files.set('_redirects', languages.flatMap(({ code }) =>
    Object.entries(moved).map(([from, to]) => `${address(code, from)} ${address(code, to)} 301\n`)).join(''))
  return files
}

import { useCallback, useEffect, useState } from 'react'
import type { Lang } from './engine/timeline'
import { catalog, playlist } from './episodes/catalog'
import { initialLang, ui } from './i18n'
import { Player } from './player/Player'
import { Pizza } from './shop/Pizza'

const readPath = () => location.hash.replace(/^#\/?/, '')

export function App() {
  const [lang, setLang] = useState<Lang>(initialLang)
  const [path, setPath] = useState(readPath)
  const [moved, setMoved] = useState(false)
  const t = ui[lang]
  const index = Math.max(0, playlist.findIndex((entry) => entry.path === path))
  const entry = playlist[index]!

  useEffect(() => {
    const onHash = () => {
      setPath(readPath())
      setMoved(true)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang
    document.title = `${entry.concept.title} · Pizza Engineering`
    localStorage.setItem('lang', lang)
  }, [lang, entry])

  const go = useCallback((to: string) => {
    location.hash = `/${to}`
  }, [])
  const previous = playlist[index - 1]
  const next = playlist[index + 1]
  const onPrevious = useCallback(() => previous && go(previous.path), [previous, go])
  const onNext = useCallback(() => next && go(next.path), [next, go])

  return (
    <div className="app">
      <aside>
        <div className="brand">
          <svg viewBox="-48 -22 96 46" aria-hidden="true">
            <Pizza x={0} y={0} order={0} baked={0.4} />
          </svg>
          <div>
            <strong>Pizza Engineering</strong>
            <p>{t.tagline}</p>
          </div>
        </div>

        <div className="langs" role="group" aria-label={t.language}>
          {(['en', 'tr'] as const).map((code) => (
            <button key={code} aria-pressed={lang === code} onClick={() => setLang(code)}>
              {code === 'en' ? 'English' : 'Türkçe'}
            </button>
          ))}
        </div>

        <nav aria-label={t.episodes}>
          {catalog.map((category) => (
            <section key={category.slug}>
              <h2>{category.title}</h2>
              <ol>
                {category.concepts.map((concept) => {
                  const to = `${category.slug}/${concept.slug}`
                  const body = (
                    <>
                      <b>{concept.title}</b>
                      {!concept.episode && <em>{t.soon}</em>}
                      <span>{concept.question[lang]}</span>
                    </>
                  )
                  return (
                    <li key={concept.slug}>
                      {concept.episode ? (
                        <a href={`#/${to}`} aria-current={entry.path === to ? 'page' : undefined}>
                          {body}
                        </a>
                      ) : (
                        <div className="soon">
                          {body}
                        </div>
                      )}
                    </li>
                  )
                })}
              </ol>
            </section>
          ))}
        </nav>
      </aside>

      <main>
        <Player
          key={entry.path}
          entry={entry}
          lang={lang}
          autoplay={moved}
          onPrevious={previous && onPrevious}
          onNext={next && onNext}
        />
      </main>
    </div>
  )
}

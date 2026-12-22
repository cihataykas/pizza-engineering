import { useCallback, useEffect, useState } from 'react'
import type { Lang } from './engine/timeline'
import { playlist } from './episodes/catalog'
import { initialLang } from './i18n'
import { Sidebar } from './nav/Sidebar'
import { Player } from './player/Player'

const readPath = () => location.hash.replace(/^#\/?/, '')

export function App() {
  const [lang, setLang] = useState<Lang>(initialLang)
  const [path, setPath] = useState(readPath)
  const [moved, setMoved] = useState(false)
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
      <Sidebar entry={entry} lang={lang} onLang={setLang} />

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

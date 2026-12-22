import { useCallback, useEffect, useRef, useState } from 'react'
import { direction, type Lang } from './engine/language'
import { playlist } from './episodes/catalog'
import { loadLanguage } from './locales/load'
import { Sidebar } from './nav/Sidebar'
import { Player } from './player/Player'

const readPath = () => location.hash.replace(/^#\/?/, '')

export function App({ startLang }: { startLang: Lang }) {
  const [lang, setLang] = useState(startLang)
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
    document.documentElement.dir = direction(lang)
    document.title = `${entry.concept.title} · Pizza Engineering`
    localStorage.setItem('lang', lang)
  }, [lang, entry])

  /** The page keeps its language until the new one has arrived. */
  const wanted = useRef(lang)
  const onLang = useCallback(async (next: Lang) => {
    wanted.current = next
    await loadLanguage(next)
    if (wanted.current === next) setLang(next)
  }, [])

  const go = useCallback((to: string) => {
    location.hash = `/${to}`
  }, [])
  const previous = playlist[index - 1]
  const next = playlist[index + 1]
  const onPrevious = useCallback(() => previous && go(previous.path), [previous, go])
  const onNext = useCallback(() => next && go(next.path), [next, go])

  return (
    <div className="app">
      <Sidebar entry={entry} lang={lang} onLang={onLang} />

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

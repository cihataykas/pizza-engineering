import { useCallback, useEffect, useRef, useState } from 'react'
import { address, readAddress } from './address'
import { count } from './count'
import { direction, type Lang } from './engine/language'
import { playlist } from './episodes/catalog'
import { pageTitle } from './head'
import { Intro } from './intro/Intro'
import { loadLanguage } from './locales/load'
import { Sidebar } from './nav/Sidebar'
import { Player } from './player/Player'

const seenLetter = () => localStorage.getItem('intro') === 'seen'

/**
 * Where a visit starts. '' is the letter from the author. Someone who knows it goes straight to the
 * episodes, and so does a link to an episode.
 */
export function startPath(path: string) {
  if (playlist.some((entry) => entry.path === path)) return path
  return seenLetter() ? playlist[0]!.path : ''
}

export function App({ startLang, start }: { startLang: Lang; start: string }) {
  const [lang, setLang] = useState(startLang)
  const [path, setPath] = useState(start)
  const [moved, setMoved] = useState(false)
  const index = playlist.findIndex((entry) => entry.path === path)
  const entry = playlist[index]

  useEffect(() => {
    const onBack = () => {
      const { path } = readAddress(location)
      setPath(playlist.some((entry) => entry.path === path) ? path : '')
      setMoved(true)
    }
    window.addEventListener('popstate', onBack)
    return () => window.removeEventListener('popstate', onBack)
  }, [])

  useEffect(() => {
    const here = address(lang, path)
    if (location.pathname !== here || location.hash) history.replaceState(null, '', here + location.search)
    document.documentElement.lang = lang
    document.documentElement.dir = direction(lang)
    document.title = pageTitle(lang, entry)
    // Phones share this address instead of the one in the address bar.
    document.querySelector('link[rel=canonical]')?.setAttribute('href', location.origin + here)
    localStorage.setItem('lang', lang)
  }, [lang, path, entry])

  /** The page keeps its language until the new one has arrived. */
  const wanted = useRef(lang)
  const onLang = useCallback(async (next: Lang) => {
    wanted.current = next
    await loadLanguage(next)
    if (wanted.current === next) setLang(next)
  }, [])

  const go = useCallback((to: string) => {
    history.pushState(null, '', address(lang, to))
    setPath(to)
    setMoved(true)
  }, [lang])
  const previous = playlist[index - 1]
  const next = playlist[index + 1]
  const onPrevious = useCallback(() => previous && go(previous.path), [previous, go])
  const onNext = useCallback(() => next && go(next.path), [next, go])

  if (!entry) {
    const onStart = (to = playlist[0]!.path) => {
      localStorage.setItem('intro', 'seen')
      count('videos', lang)
      go(to)
      // Someone who clicked on a moment wants to see it. The first episode waits for its play button.
      if (to === playlist[0]!.path) setMoved(false)
      scrollTo(0, 0)
    }
    return <Intro lang={lang} onLang={onLang} onStart={onStart} />
  }

  return (
    <div className="app">
      <Sidebar entry={entry} lang={lang} onLang={onLang} onGo={go} />

      <main>
        <Player
          key={entry.path}
          entry={entry}
          lang={lang}
          autoplay={moved}
          next={next}
          onPrevious={previous && onPrevious}
          onNext={next && onNext}
        />
      </main>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { AUTHOR_X, REPO } from '../about'
import { count } from '../count'
import type { Lang } from '../engine/language'
import { LanguageSelect } from '../nav/LanguageSelect'
import { Mark } from '../nav/Links'
import { Defs } from '../shop/Defs'
import { COUNTER_Y } from '../shop/Kitchen'
import { OWNER, Person } from '../shop/People'
import { Pizza } from '../shop/Pizza'
import { Room } from '../shop/Room'
import { letter } from './text'

interface Props {
  lang: Lang
  onLang: (lang: Lang) => void
  onStart: () => void
}

export function Intro({ lang, onLang, onStart }: Props) {
  const t = letter[lang]

  return (
    <div className="intro">
      <header>
        <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="" width="72" height="72" />
        <strong>Pizza Engineering</strong>
        <LanguageSelect lang={lang} onLang={onLang} />
      </header>
      <main>
        <Welcome />
        <article>
          <h1>{t.hello}</h1>
          {t.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <p><b>{t.support}</b></p>
          <div className="actions">
            <button onClick={onStart}>{t.start}</button>
            <a href={AUTHOR_X} onClick={() => count('x', lang)} target="_blank" rel="noreferrer"><Mark name="x" />{t.follow}</a>
            <a href={REPO} onClick={() => count('github', lang)} target="_blank" rel="noreferrer"><Mark name="github" />{t.source}</a>
          </div>
          <small>
            {t.license}: <a href={`${REPO}/blob/main/LICENSE`} target="_blank" rel="noreferrer">PolyForm Noncommercial 1.0.0</a>
            {', '}
            <a href={`${REPO}/blob/main/LICENSE-CONTENT.md`} target="_blank" rel="noreferrer">CC BY-NC-SA 4.0</a>
          </small>
        </article>
      </main>
    </div>
  )
}

/** The cook says hello. It stands still for people who asked for less movement. */
function Welcome() {
  const [time, setTime] = useState(1)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const start = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      setTime(1 + (now - start) / 1000)
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <svg viewBox="316 0 628 368" aria-hidden="true">
      <Defs />
      <Room time={time} />
      <Pizza x={618} y={COUNTER_Y - 16} order={0} size={62} baked={0.45} steam={time} />
      <Person x={452} y={364} look={OWNER} time={time} mood={1} arms="wave" scale={1.35} />
    </svg>
  )
}

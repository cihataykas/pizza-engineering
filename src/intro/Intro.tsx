import { AUTHOR_X, REPO } from '../about'
import { count } from '../count'
import type { Lang } from '../engine/language'
import { LanguageSelect } from '../nav/LanguageSelect'
import { Mark } from '../nav/Links'
import { Floating } from './Floating'
import { Moments } from './Moments'
import { letter } from './text'

interface Props {
  lang: Lang
  onLang: (lang: Lang) => void
  /** Goes on to the episodes: to the one that was clicked, or to the first. */
  onStart: (path?: string) => void
}

export function Intro({ lang, onLang, onStart }: Props) {
  const t = letter[lang]

  return (
    <div className="intro">
      <Floating />
      <header>
        <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="" width="72" height="72" />
        <strong>Pizza Engineering</strong>
        <LanguageSelect lang={lang} onLang={onLang} />
      </header>
      <main>
        <Moments lang={lang} onOpen={onStart} />
        <article>
          <h1>{t.hello}</h1>
          {t.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <p><b>{t.support}</b></p>
          <div className="actions">
            <button onClick={() => onStart()}>{t.start}</button>
            <a href={AUTHOR_X} onClick={() => count('x', lang)} target="_blank" rel="noreferrer"><Mark name="x" />{t.follow}</a>
            <a href={REPO} onClick={() => count('github', lang)} target="_blank" rel="noreferrer"><Mark name="github" />{t.source}</a>
          </div>
        </article>
      </main>
    </div>
  )
}

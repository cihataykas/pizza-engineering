import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { AUTHOR_X, REPO, VERSION } from '../about'
import { address } from '../address'
import { count } from '../count'
import { inLang, type Lang } from '../engine/language'
import { catalog, type Entry } from '../episodes/catalog'
import { ui } from '../i18n'
import { categoryIcons, icons, TopicIcon } from './icons'
import { LanguageSelect } from './LanguageSelect'
import { Mark } from './Links'

interface Props {
  entry: Entry
  lang: Lang
  onLang: (lang: Lang) => void
  /** Shows another page. '' is the letter from the author. */
  onGo: (path: string) => void
}

export function Sidebar({ entry, lang, onLang, onGo }: Props) {
  const t = ui[lang]
  const current = entry.category.slug
  const [open, setOpen] = useState<string[]>([current])
  const [shown, setShown] = useState(current)
  const list = useRef<HTMLElement>(null)

  // Moving on to an episode in another category opens that category.
  if (shown !== current) {
    setShown(current)
    if (!open.includes(current)) setOpen([...open, current])
  }

  useEffect(() => {
    const side = list.current?.closest('aside')
    // On a phone the list is below the player. Do not pull the page down to it.
    if (side && side.scrollHeight > side.clientHeight) {
      list.current?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' })
    }
  }, [entry])

  const showCurrent = () => {
    if (!open.includes(current)) setOpen([...open, current])
    // The list may have just been opened: wait until it is on the page.
    requestAnimationFrame(() => list.current?.querySelector('[aria-current]')?.scrollIntoView({ block: 'center' }))
  }

  /** A plain click stays in the app. With a key held down, the browser opens a new tab as usual. */
  const follow = (event: MouseEvent, path: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    onGo(path)
    scrollTo(0, 0)
  }

  const toggle = (slug: string) =>
    setOpen((all) => (all.includes(slug) ? all.filter((s) => s !== slug) : [...all, slug]))

  return (
    <aside>
      <a className="brand" href={address(lang)} onClick={(e) => follow(e, '')}>
        <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="" width="72" height="72" />
        <span>
          <strong>Pizza Engineering</strong>
          <small>{t.tagline}</small>
        </span>
      </a>

      <LanguageSelect lang={lang} onLang={onLang} />

      <button className="now" data-category={current} onClick={showCurrent}>
        <TopicIcon drawing={icons[entry.concept.slug]} />
        <small>
          {t.watching}: <bdi>{entry.category.title}</bdi>
        </small>
        <b><bdi>{entry.concept.title}</bdi></b>
      </button>

      <nav aria-label={t.episodes} ref={list}>
        {catalog.map((category) => {
          const isOpen = open.includes(category.slug)
          return (
            <section key={category.slug} data-category={category.slug} data-current={category.slug === current || undefined}>
              <h2>
                <button aria-expanded={isOpen} aria-controls={`list-${category.slug}`} onClick={() => toggle(category.slug)}>
                  <TopicIcon drawing={categoryIcons[category.slug]} />
                  <span>{category.title}</span>
                  <small>{t.topics(category.concepts.length)}</small>
                  <svg className="chevron" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M6 9.5L12 15.5L18 9.5" />
                  </svg>
                </button>
              </h2>
              <ol id={`list-${category.slug}`} hidden={!isOpen}>
                {category.concepts.map((concept) => {
                  const to = `${category.slug}/${concept.slug}`
                  const body = (
                    <>
                      <TopicIcon drawing={icons[concept.slug]} />
                      <b>
                        {concept.title}
                        {!concept.episode && <em> {t.soon}</em>}
                      </b>
                      <span>{inLang(concept.question, lang)}</span>
                    </>
                  )
                  return (
                    <li key={concept.slug}>
                      {concept.episode ? (
                        <a href={address(lang, to)} onClick={(e) => follow(e, to)} aria-current={entry.path === to ? 'page' : undefined}>{body}</a>
                      ) : (
                        <div className="soon">{body}</div>
                      )}
                    </li>
                  )
                })}
              </ol>
            </section>
          )
        })}
      </nav>

      <footer>
        <a href={REPO} onClick={() => count('github', lang)} target="_blank" rel="noreferrer" aria-label="GitHub" title="GitHub"><Mark name="github" /></a>
        <a href={AUTHOR_X} onClick={() => count('x', lang)} target="_blank" rel="noreferrer" aria-label="X: @cihataykas" title="@cihataykas"><Mark name="x" /></a>
        <small>{VERSION ? <a href={`${REPO}/releases`} target="_blank" rel="noreferrer">v{VERSION}</a> : 'dev'}</small>
      </footer>
    </aside>
  )
}

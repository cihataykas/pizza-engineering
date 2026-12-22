import { useEffect, useRef, useState } from 'react'
import { inLang, languages, type Lang } from '../engine/language'
import { catalog, type Entry } from '../episodes/catalog'
import { ui } from '../i18n'
import { categoryIcons, icons, TopicIcon } from './icons'

interface Props {
  entry: Entry
  lang: Lang
  onLang: (lang: Lang) => void
}

export function Sidebar({ entry, lang, onLang }: Props) {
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

  const toggle = (slug: string) =>
    setOpen((all) => (all.includes(slug) ? all.filter((s) => s !== slug) : [...all, slug]))

  return (
    <aside>
      <div className="brand">
        <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="" width="72" height="72" />
        <div>
          <strong>Pizza Engineering</strong>
          <p>{t.tagline}</p>
        </div>
      </div>

      <label className="langs">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 3A9 9 0 1 0 12.01 3ZM3.5 9H20.5M3.5 15H20.5M12 3Q7.5 7.5 7.5 12T12 21Q16.5 16.5 16.5 12T12 3" />
        </svg>
        <select value={lang} aria-label={t.language} onChange={(e) => onLang(e.target.value as Lang)}>
          {languages.map(({ code, name }) => (
            <option key={code} value={code} lang={code}>
              {name}
            </option>
          ))}
        </select>
      </label>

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
                        <a href={`#/${to}`} aria-current={entry.path === to ? 'page' : undefined}>{body}</a>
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
    </aside>
  )
}

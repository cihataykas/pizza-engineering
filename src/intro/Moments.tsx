import { useEffect, useState } from 'react'
import { address } from '../address'
import type { Lang } from '../engine/language'
import { clamp } from '../engine/timeline'
import { playlist, type Entry } from '../episodes/catalog'
import { Icon } from '../player/Icon'
import { Defs } from '../shop/Defs'
import { STAGE } from '../shop/Kitchen'

const SECONDS = 7
const FADE = 0.6

interface Moment {
  entry: Entry
  start: number
}

/** All episodes in a random order, each with a random moment from the middle, where something happens. */
export function pickMoments(random = Math.random): Moment[] {
  const mixed = playlist.map((entry) => ({ entry, order: random() })).sort((a, b) => a.order - b.order)
  return mixed.map(({ entry }) => {
    const { cues, duration } = entry.episode.script
    const good = cues.filter((cue) => cue.start > duration * 0.2 && cue.start + SECONDS < duration * 0.85)
    const cue = good[Math.floor(random() * good.length)] ?? cues[0]!
    return { entry, start: cue.start + 0.5 }
  })
}

/** Short moments from the episodes, one after another. A click opens the episode. */
export function Moments({ lang, onOpen }: { lang: Lang; onOpen: (path: string) => void }) {
  const [moments] = useState(pickMoments)
  const [time, setTime] = useState(0)

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let last = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      // The first frame can carry a time from just before the start.
      const passed = clamp((now - last) / 1000, 0, 0.1)
      last = now
      setTime((t) => t + passed)
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [])

  const turn = Math.floor(time / SECONDS)
  const inside = time % SECONDS
  const at = (n: number) => moments[n % moments.length]!
  const now = at(turn)
  const fading = turn > 0 && inside < FADE
  const { category, concept, path } = now.entry

  return (
    <a
      className="moments"
      href={address(lang, path)}
      data-category={category.slug}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        onOpen(path)
      }}
    >
      <svg viewBox={`0 0 ${STAGE.width} ${STAGE.height}`} direction="ltr" aria-hidden="true">
        <Defs />
        {fading && <Picture moment={at(turn - 1)} time={SECONDS} lang={lang} />}
        <g key={turn} opacity={fading ? clamp(inside / FADE) : 1}>
          <Picture moment={now} time={inside} lang={lang} />
        </g>
      </svg>
      <span>
        <Icon name="play" />
        <small><bdi>{category.title}</bdi></small>
        <b><bdi>{concept.title}</bdi></b>
      </span>
    </a>
  )
}

function Picture({ moment, time, lang }: { moment: Moment; time: number; lang: Lang }) {
  const { Scene } = moment.entry.episode
  return (
    <g>
      <rect width={STAGE.width} height={STAGE.height} fill="#fff" />
      <Scene time={moment.start + time} lang={lang} />
    </g>
  )
}

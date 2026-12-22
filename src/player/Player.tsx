import { useEffect, useMemo, useRef, useState } from 'react'
import { count } from '../count'
import { inLang, type Lang } from '../engine/language'
import { activeAt, clamp } from '../engine/timeline'
import type { Entry } from '../episodes/catalog'
import { ui } from '../i18n'
import { highlight } from './highlight'
import { Defs } from '../shop/Defs'
import { STAGE } from '../shop/Kitchen'
import { textUnits } from '../shop/measure'
import { useEffects } from '../sound/useEffects'
import { Icon } from './Icon'
import { CARD, cardSounds, isFull, TitleCard } from './TitleCard'
import { useClock } from './useClock'

const SPEEDS = [0.75, 1, 1.25, 1.5]
/** The code examples are hidden until they are good enough. */
const SHOW_CODE = false as boolean
/** How long the button for the next topic waits before it goes on by itself, in seconds. */
const WAIT = 6
const clockText = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

interface Props {
  entry: Entry
  lang: Lang
  autoplay: boolean
  /** The topic after this one. */
  next?: Entry
  onPrevious?: () => void
  onNext?: () => void
}

export function Player({ entry, lang, autoplay, next, onPrevious, onNext }: Props) {
  const { script, Scene, code } = entry.episode
  const t = ui[lang]
  const [sound, setSound] = useState(() => localStorage.getItem('sound') !== 'off')
  // Turkish has its own voice. In the other languages the voice is English, and only the captions are in the chosen one.
  const voice = sound ? `${import.meta.env.BASE_URL}voice/${lang === 'tr' ? 'tr/' : ''}${entry.path}.mp3` : undefined
  const clock = useClock(script.duration, { autoplay, voice, lead: CARD })
  const { playing, ended, toggle, skip, seek } = clock
  const time = Math.max(0, clock.time)
  const [effects, setEffects] = useState(() => localStorage.getItem('effects') !== 'off')
  const sounds = useMemo(() => [...cardSounds, ...(entry.episode.sounds ?? [])], [entry])
  // The narrator comes first: next to the voice, the effects are quieter.
  useEffects(sounds, { time: clock.time, playing, speed: clock.speed, volume: effects ? (sound ? 0.55 : 0.9) : 0 })
  const frame = useRef<HTMLDivElement>(null)
  const [full, setFull] = useState(() => document.fullscreenElement !== null)
  // On a phone the full text would push the episode list far down the page.
  const [wide] = useState(() => matchMedia('(min-width: 901px)').matches)
  /** The moment under the mouse on the progress bar. */
  const [hover, setHover] = useState<number>()
  const cue = activeAt(script.cues, time)
  const chapter = activeAt(script.chapters, time)
  const pointed = hover === undefined ? undefined : activeAt(script.chapters, hover)
  const share = (seconds: number) => `${(seconds / script.duration) * 100}%`
  const action = ended ? t.replay : playing ? t.pause : t.play

  // Count an episode once when it starts and once when it is over.
  const counted = useRef({ play: false, finish: false })
  useEffect(() => {
    const what = ended ? 'finish' : 'play'
    if ((!playing && !ended) || counted.current[what]) return
    counted.current[what] = true
    count(what, lang, entry.path)
  }, [playing, ended, lang, entry])

  useEffect(() => {
    if (!ended || !onNext) return
    const timer = setTimeout(onNext, WAIT * 1000)
    return () => clearTimeout(timer)
  }, [ended, onNext])

  useEffect(() => {
    const onChange = () => setFull(document.fullscreenElement !== null)
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      // Focused controls keep their own keys.
      if (event.target instanceof Element && event.target.closest('button, input, select, a')) return
      if (event.key === ' ') toggle()
      else if (event.key === 'ArrowRight') skip(5)
      else if (event.key === 'ArrowLeft') skip(-5)
      else return
      event.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [toggle, skip])

  const toggleSound = () => {
    localStorage.setItem('sound', sound ? 'off' : 'on')
    setSound(!sound)
  }

  const toggleEffects = () => {
    localStorage.setItem('effects', effects ? 'off' : 'on')
    setEffects(!effects)
  }

  const toggleFull = () => {
    if (document.fullscreenElement) void document.exitFullscreen()
    // Not the player itself: it is a new one for every topic, and full screen would end with it.
    else void frame.current?.parentElement?.requestFullscreen()
  }

  return (
    <>
      <div className="player" ref={frame} dir="ltr">
        <div className="stage" onClick={toggle}>
          <svg viewBox={`0 0 ${STAGE.width} ${STAGE.height}`} role="img" aria-label={inLang(cue.text, lang)}>
            <Defs />
            {/* Under the full card, the edge of the scene would shine through as a thin line. */}
            {!isFull(clock.time) && <Scene time={time} lang={lang} />}
            {clock.time < 0 && <TitleCard time={clock.time + CARD} category={entry.category.title} title={entry.concept.title} />}
          </svg>
          {!playing && clock.time === -CARD && (
            <button className="big-play" aria-label={t.play}>
              <Icon name="play" />
            </button>
          )}
          {ended && next && onNext && (
            <button
              className="up-next"
              style={{ '--wait': `${WAIT}s` } as React.CSSProperties}
              onClick={(event) => {
                event.stopPropagation()
                onNext()
              }}
            >
              <Icon name="play" />
              <span>{t.upNext}</span>
              <b><bdi>{next.concept.title}</bdi></b>
            </button>
          )}
        </div>

        <p className="caption" dir="auto">{clock.time < 0 && playing ? '' : inLang(cue.text, lang)}</p>

        <div className="scrubber">
          <input
            type="range"
            min={0}
            max={script.duration}
            step={0.1}
            value={time}
            aria-label={t.seek}
            aria-valuetext={`${clockText(time)}, ${inLang(chapter.title, lang)}`}
            onChange={(e) => seek(Number(e.target.value))}
            onPointerMove={(e) => {
              const box = e.currentTarget.getBoundingClientRect()
              setHover(clamp((e.clientX - box.left) / box.width) * script.duration)
            }}
            onPointerLeave={() => setHover(undefined)}
            onPointerCancel={() => setHover(undefined)}
            style={{ '--done': share(time) } as React.CSSProperties}
          />
          {pointed && hover !== undefined && (
            <>
              <u style={{ left: share(pointed.start), width: share(pointed.end - pointed.start) }} />
              <output
                aria-hidden="true"
                style={{ '--x': share(hover), '--chars': textUnits(inLang(pointed.title, lang)) * 2 + 6 } as React.CSSProperties}
              >
                <bdi>{inLang(pointed.title, lang)}</bdi>
                <small>{clockText(hover)}</small>
              </output>
            </>
          )}
          {script.chapters.slice(1).map((c) => (
            <i key={c.start} style={{ left: share(c.start) }} />
          ))}
        </div>

        <div className="controls">
          <button onClick={onPrevious} disabled={!onPrevious} aria-label={t.previous} title={t.previous}>
            <Icon name="previous" />
          </button>
          <button onClick={toggle} aria-label={action} title={action}>
            <Icon name={ended ? 'replay' : playing ? 'pause' : 'play'} />
          </button>
          <button onClick={onNext} disabled={!onNext} aria-label={t.next} title={t.next}>
            <Icon name="next" />
          </button>
          <span className="time">
            {clockText(time)} / {clockText(script.duration)}
          </span>
          <span className="chapter" dir="auto">{inLang(chapter.title, lang)}</span>
          <button onClick={toggleSound} aria-label={sound ? t.mute : t.unmute} title={sound ? t.mute : t.unmute}>
            <Icon name={sound ? 'sound' : 'muted'} />
          </button>
          <button onClick={toggleEffects} aria-label={effects ? t.effectsOff : t.effectsOn} title={effects ? t.effectsOff : t.effectsOn}>
            <Icon name={effects ? 'effects' : 'noEffects'} />
          </button>
          <select
            value={clock.speed}
            aria-label={t.speed}
            title={t.speed}
            onChange={(e) => clock.setSpeed(Number(e.target.value))}
          >
            {SPEEDS.map((s) => (
              <option key={s} value={s}>
                {s}×
              </option>
            ))}
          </select>
          <button
            onClick={toggleFull}
            aria-label={full ? t.exitFullscreen : t.fullscreen}
            title={full ? t.exitFullscreen : t.fullscreen}
          >
            <Icon name="full" />
          </button>
        </div>
      </div>

      <header className="about">
        <h1><bdi>{entry.concept.title}</bdi></h1>
        <p>{inLang(entry.concept.question, lang)}</p>
      </header>

      <div className={SHOW_CODE ? 'notes' : 'notes single'}>
        <details open={wide}>
          <summary>{t.transcript}</summary>
          {script.chapters.map((c) => (
            <div key={c.start} className="transcript">
              <h3>{inLang(c.title, lang)}</h3>
              {c.cues.map((line) => (
                <button key={line.id} aria-current={line === cue} onClick={() => seek(line.start)}>
                  <span>{clockText(line.start)}</span>
                  {inLang(line.text, lang)}
                </button>
              ))}
            </div>
          ))}
        </details>
        {SHOW_CODE && <section>
          <h2>{t.code}</h2>
          {code.map((block) => (
            <figure key={block.source}>
              <figcaption>{inLang(block.title, lang)}</figcaption>
              <pre dir="ltr">
                {block.source.split('\n').map((line, i) => (
                  <span key={i} className="line">
                    {highlight(line).map((part, j) => (
                      <span key={j} className={part.kind}>
                        {part.text}
                      </span>
                    ))}
                    {'\n'}
                  </span>
                ))}
              </pre>
            </figure>
          ))}
        </section>}
      </div>
    </>
  )
}

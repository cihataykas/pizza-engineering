import { useEffect, useRef, useState } from 'react'
import { count } from '../count'
import { inLang, type Lang } from '../engine/language'
import { activeAt, clamp } from '../engine/timeline'
import type { Entry } from '../episodes/catalog'
import { ui } from '../i18n'
import { highlight } from './highlight'
import { Defs } from '../shop/Defs'
import { STAGE } from '../shop/Kitchen'
import { textUnits } from '../shop/measure'
import { Icon } from './Icon'
import { useClock } from './useClock'

const SPEEDS = [0.75, 1, 1.25, 1.5]
const clockText = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

interface Props {
  entry: Entry
  lang: Lang
  autoplay: boolean
  onPrevious?: () => void
  onNext?: () => void
}

export function Player({ entry, lang, autoplay, onPrevious, onNext }: Props) {
  const { script, Scene, code } = entry.episode
  const t = ui[lang]
  const [sound, setSound] = useState(() => localStorage.getItem('sound') !== 'off')
  // The voice is English in every language. The captions are in the chosen one.
  const voice = sound ? `${import.meta.env.BASE_URL}voice/${entry.path}.mp3` : undefined
  const clock = useClock(script.duration, { autoplay, voice })
  const { time, playing, ended, toggle, skip, seek } = clock
  const frame = useRef<HTMLDivElement>(null)
  const [full, setFull] = useState(false)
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
    if (ended && onNext) onNext()
  }, [ended, onNext])

  useEffect(() => {
    const onChange = () => setFull(document.fullscreenElement === frame.current)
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

  const toggleFull = () => {
    if (document.fullscreenElement) void document.exitFullscreen()
    else void frame.current?.requestFullscreen()
  }

  return (
    <>
      <div className="player" ref={frame} dir="ltr">
        <div className="stage" onClick={toggle}>
          <svg viewBox={`0 0 ${STAGE.width} ${STAGE.height}`} role="img" aria-label={inLang(cue.text, lang)}>
            <Defs />
            <Scene time={time} lang={lang} />
          </svg>
          {!playing && time === 0 && (
            <button className="big-play" aria-label={t.play}>
              <Icon name="play" />
            </button>
          )}
        </div>

        <p className="caption" dir="auto">{inLang(cue.text, lang)}</p>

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

      <div className="notes">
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
        <section>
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
        </section>
      </div>
    </>
  )
}

import { useCallback, useEffect, useRef, useState } from 'react'
import { clamp } from '../engine/timeline'

interface Options {
  autoplay: boolean
  /** A sound file as long as the episode. While it plays, it keeps the time. */
  voice?: string
  /** Seconds before the episode begins, for the title card. The time is below zero until then. */
  lead: number
}

/** The only moving part of the app: a clock that can be stopped and moved. */
export function useClock(duration: number, { autoplay, voice, lead }: Options) {
  const [time, setTime] = useState(-lead)
  const [playing, setPlaying] = useState(autoplay)
  const [speed, setSpeed] = useState(1)
  const ended = time >= duration
  const running = playing && !ended
  const audio = useRef<HTMLAudioElement>(null)
  const latest = useRef(-lead)
  const begun = time >= 0

  useEffect(() => {
    latest.current = time
  }, [time])

  useEffect(() => {
    if (!voice) return
    const element = new Audio(voice)
    element.preload = 'auto'
    audio.current = element
    return () => {
      element.pause()
      audio.current = null
    }
  }, [voice])

  useEffect(() => {
    if (audio.current) audio.current.playbackRate = speed
  }, [speed, voice])

  useEffect(() => {
    const element = audio.current
    if (!running || !element) return
    if (!begun) {
      // Safari allows sound only right after a click. Start now, stop at once, and it may speak after the title card.
      element.play().then(() => { if (latest.current < 0) element.pause() }).catch(() => undefined)
      return
    }
    element.currentTime = latest.current
    // The browser may refuse sound before the first click. The picture goes on without it.
    element.play().catch(() => undefined)
    return () => element.pause()
  }, [running, voice, begun])

  useEffect(() => {
    if (!running) return
    let last = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      // A hidden tab stops frames. Do not jump ahead when it comes back.
      const passed = Math.min((now - last) / 1000, 0.1)
      last = now
      const element = audio.current
      const speaking = element && !element.paused && !element.ended && !element.error
      setTime((t) => Math.min(duration, speaking && t >= 0 ? element.currentTime : t + passed * speed))
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [running, speed, duration])

  const seek = useCallback(
    (to: number) => {
      const target = clamp(to, 0, duration)
      if (audio.current) audio.current.currentTime = target
      latest.current = target
      setTime(target)
    },
    [duration],
  )
  const skip = useCallback((by: number) => seek(latest.current + by), [seek])
  const toggle = useCallback(() => {
    if (ended) {
      seek(0)
      setPlaying(true)
    } else setPlaying((p) => !p)
  }, [ended, seek])

  return { time, playing: running, ended, speed, setSpeed, seek, skip, toggle }
}

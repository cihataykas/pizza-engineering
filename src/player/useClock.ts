import { useCallback, useEffect, useState } from 'react'
import { clamp } from '../engine/timeline'

/** The only moving part of the app: a clock that can be stopped and moved. */
export function useClock(duration: number, autoplay: boolean) {
  const [time, setTime] = useState(0)
  const [playing, setPlaying] = useState(autoplay)
  const [speed, setSpeed] = useState(1)
  const ended = time >= duration

  useEffect(() => {
    if (!playing || ended) return
    let last = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      // A hidden tab stops frames. Do not jump ahead when it comes back.
      const passed = Math.min((now - last) / 1000, 0.1)
      last = now
      setTime((t) => Math.min(duration, t + passed * speed))
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [playing, ended, speed, duration])

  const seek = useCallback((to: number) => setTime(clamp(to, 0, duration)), [duration])
  const skip = useCallback((by: number) => setTime((t) => clamp(t + by, 0, duration)), [duration])
  const toggle = useCallback(() => {
    if (ended) {
      setTime(0)
      setPlaying(true)
    } else setPlaying((p) => !p)
  }, [ended])

  return { time, playing: playing && !ended, ended, speed, setSpeed, seek, skip, toggle }
}

import { useEffect, useRef } from 'react'
import { LONG, sound, type Effect, type SoundName } from './kit'

/** Sounds are handed over a little early, so that they start exactly on time. */
const AHEAD = 0.12

let context: AudioContext | undefined
const buffers = new Map<SoundName, AudioBuffer>()

function bufferFor(ctx: AudioContext, name: SoundName) {
  let buffer = buffers.get(name)
  if (!buffer) {
    const samples = sound(name)
    buffer = ctx.createBuffer(1, samples.length, sound.rate)
    buffer.copyToChannel(samples, 0)
    buffers.set(name, buffer)
  }
  return buffer
}

interface Options {
  time: number
  playing: boolean
  speed: number
  /** From 0 (off) to 1. */
  volume: number
}

/** Plays the sound effects of an episode when the clock comes to them. After a jump, the ones in between stay silent. */
export function useEffects(effects: readonly Effect[], { time, playing, speed, volume }: Options) {
  const bus = useRef<GainNode>(null)
  /** Everything before this moment has been handed over. */
  const done = useRef(0)
  const on = playing && volume > 0

  useEffect(() => {
    if (!on || typeof AudioContext === 'undefined') return
    context ??= new AudioContext()
    const ctx = context
    // The browser may refuse sound before the first click. Then the episode goes on without effects.
    ctx.resume().catch(() => undefined)
    const gain = ctx.createGain()
    gain.gain.value = volume
    gain.connect(ctx.destination)
    bus.current = gain
    done.current = -Infinity
    return () => {
      // Pause, or another episode: whatever still rings fades out quickly.
      bus.current = null
      gain.gain.setTargetAtTime(0, ctx.currentTime, 0.03)
      setTimeout(() => gain.disconnect(), 300)
    }
  }, [on, volume])

  useEffect(() => {
    const [ctx, out] = [context, bus.current]
    if (!on || !ctx || !out) return
    const until = time + AHEAD * speed
    const jumped = time > done.current + 0.3 || until < done.current - 0.3
    const from = jumped ? time : done.current
    done.current = Math.max(from, until)
    if (ctx.state !== 'running') return
    for (const { at, name, pitch = 1, loud = 1 } of effects) {
      if (at < from || at >= until) continue
      const source = ctx.createBufferSource()
      source.buffer = bufferFor(ctx, name)
      source.playbackRate.value = pitch * (LONG.includes(name) ? speed : 1)
      const level = ctx.createGain()
      level.gain.value = loud
      source.connect(level).connect(out)
      source.start(ctx.currentTime + Math.max(0, (at - time) / speed))
    }
  }, [effects, on, speed, time])
}

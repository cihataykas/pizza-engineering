/**
 * Every sound effect of the shop, made from numbers like the drawings: no sound files.
 * A sound means the same in every episode. Use `ding` only for right and `bop` only for wrong.
 */

const TAU = Math.PI * 2
const RATE = 44_100

/** Always the same noise, so that a sound never changes. */
function noise(seed = 1) {
  let state = seed * 7919
  return () => {
    state = (state * 48271) % 2147483647
    return (state / 2147483647) * 2 - 1
  }
}

/** One sample after the other. `f` gets the seconds since the start. */
const draw = (seconds: number, f: (t: number) => number) =>
  Float32Array.from({ length: Math.round(seconds * RATE) }, (_, i) => f(i / RATE))

/** A tone that slides from one pitch to another. The angle is added up, so that it does not crackle. */
function slide(from: number, to: number, seconds: number) {
  let angle = 0
  return (t: number) => {
    angle += (TAU * from * (to / from) ** Math.min(1, t / seconds)) / RATE
    return Math.sin(angle)
  }
}

/** Noise with only the pitches around `pitch(t)`. */
function wind(pitch: (t: number) => number, width: number, seed?: number) {
  const next = noise(seed)
  let low = 0
  let band = 0
  return (t: number) => {
    const f = 2 * Math.sin((Math.PI * pitch(t)) / RATE)
    low += f * band
    band += f * (next() - low - width * band)
    return band
  }
}

const start = (t: number, seconds = 0.003) => Math.min(1, t / seconds)

const makers = {
  /** Something appears. */
  pop: () => {
    const body = slide(340, 640, 0.05)
    return draw(0.16, (t) => body(t) * start(t) * Math.exp(-t * 32))
  },
  /** Right! */
  ding: () => draw(1, (t) => {
    const note = (f: number, at: number) => (t < at ? 0 : (Math.sin(TAU * f * (t - at)) + 0.25 * Math.sin(TAU * f * 2 * (t - at))) * start(t - at) * Math.exp(-(t - at) * 6))
    return note(784, 0) * 0.7 + note(1175, 0.1)
  }),
  /** The shop opens: three notes before every episode. */
  hello: () => draw(1.9, (t) => [[523, 0], [659, 0.13], [1047, 0.3]].reduce((sum, [f, at]) => {
    const since = t - at!
    return since < 0 ? sum : sum + (Math.sin(TAU * f! * since) + 0.3 * Math.sin(TAU * f! * 2.76 * since) * Math.exp(-since * 9)) * start(since, 0.004) * Math.exp(-since * 3.2)
  }, 0)),
  /** Wrong. */
  bop: () => {
    const [first, second] = [slide(230, 170, 0.1), slide(180, 120, 0.12)]
    return draw(0.42, (t) => first(t) * start(t) * Math.exp(-t * 22) + (t < 0.15 ? 0 : second(t - 0.15) * start(t - 0.15) * Math.exp(-(t - 0.15) * 16)))
  },
  /** One small step of counting or looking. */
  tick: () => {
    const next = noise(3)
    return draw(0.04, (t) => (Math.sin(TAU * 1500 * t) + next() * 0.4) * start(t, 0.001) * Math.exp(-t * 170))
  },
  /** A key of a keyboard. */
  key: () => {
    const next = noise(5)
    return draw(0.07, (t) => (Math.sin(TAU * 420 * t) * 0.8 + next() * 0.6) * start(t, 0.001) * Math.exp(-t * 90))
  },
  /** Two hands meet. */
  pat: () => {
    const skin = wind(() => 900, 0.9, 7)
    return draw(0.1, (t) => (skin(t) * 1.4 + Math.sin(TAU * 170 * t)) * start(t, 0.002) * Math.exp(-t * 55))
  },
  /** Wood on wood: something finds its place. */
  clack: () => draw(0.2, (t) => (Math.sin(TAU * 820 * t) * Math.exp(-t * 60) + Math.sin(TAU * 1370 * t) * 0.5 * Math.exp(-t * 80) + Math.sin(TAU * 210 * t) * 0.9 * Math.exp(-t * 28)) * start(t, 0.001)),
  /** A page turns. */
  page: () => {
    const air = wind((t) => 1800 + 5200 * t, 0.7, 11)
    return draw(0.26, (t) => air(t) * Math.sin(Math.PI * Math.min(1, t / 0.26)) ** 1.5)
  },
  /** Something moves or the picture changes size. */
  whoosh: () => {
    const air = wind((t) => 350 + 1100 * Math.sin((Math.PI * t) / 0.7), 0.5, 13)
    return draw(0.7, (t) => air(t) * Math.sin((Math.PI * t) / 0.7) ** 2)
  },
  /** The bell on the counter. */
  bell: () => draw(1.8, (t) => [[1, 1, 2.4], [2.01, 0.5, 3.4], [2.76, 0.45, 4.6], [5.4, 0.25, 9]].reduce((sum, [f, loud, fade]) => sum + Math.sin(TAU * 1240 * f! * t) * loud! * Math.exp(-t * fade!), 0) * start(t, 0.001)),
  /** Far too much at once: it grows for 1.8 seconds and falls down. */
  swell: () => {
    const crowd = wind((t) => 220 + 900 * Math.min(1, t / 1.8) ** 2, 0.8, 17)
    const thump = slide(120, 45, 0.3)
    return draw(2.5, (t) => (t < 1.8 ? crowd(t) * (t / 1.8) ** 2 : crowd(t) * Math.exp(-(t - 1.8) * 14) + thump(t - 1.8) * 0.9 * Math.exp(-(t - 1.8) * 7)))
  },
  /** A line climbs for 6 seconds, first slowly and then fast. */
  climb: () => {
    let angle = 0
    return draw(6.2, (t) => {
      const way = Math.min(1, t / 6)
      angle += (TAU * (150 + 750 * way ** 3)) / RATE
      return (Math.sin(angle) + 0.3 * Math.sin(angle * 2)) * start(t, 0.6) * (0.35 + 0.65 * way) * (t < 6 ? 1 : 1 - (t - 6) / 0.2)
    })
  },
}

export type SoundName = keyof typeof makers

/** How loud each sound is next to the others. */
const LOUD: Record<SoundName, number> = {
  hello: 0.4, pop: 0.3, ding: 0.34, bop: 0.5, tick: 0.2, key: 0.24, pat: 0.24, clack: 0.4, page: 0.26, whoosh: 0.26, bell: 0.36, swell: 0.5, climb: 0.1,
}

/** These last as long as a movement in the picture, so they follow the speed of the player. */
export const LONG: readonly SoundName[] = ['swell', 'climb']

const made = new Map<SoundName, Float32Array<ArrayBuffer>>()

/** The samples of a sound, made the first time that it is needed. */
export function sound(name: SoundName) {
  let samples = made.get(name)
  if (!samples) {
    samples = makers[name]()
    const peak = samples.reduce((most, x) => Math.max(most, Math.abs(x)), 0)
    samples = samples.map((x) => (x / peak) * LOUD[name])
    made.set(name, samples)
  }
  return samples
}
sound.rate = RATE

/** One sound at one moment of an episode. */
export interface Effect {
  at: number
  name: SoundName
  /** 1 is normal, 2 is one octave higher. */
  pitch?: number
  /** 1 is normal. */
  loud?: number
}

/** The same sound many times, evenly spread. `pitch` can change on the way, from 0 to 1. */
export const many = (name: SoundName, count: number, from: number, seconds: number, loud = 1, pitch: (way: number) => number = () => 1): Effect[] =>
  Array.from({ length: count }, (_, i) => ({ at: from + (i / count) * seconds, name, loud, pitch: pitch(i / count) }))

/** Notes that go well together, for things that appear one after the other. */
export const NOTES = [1, 1.125, 1.25, 1.5, 1.6875, 2] as const

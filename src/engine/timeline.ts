import type { Text } from './language'

/**
 * Everything on screen is a pure function of one number: the time in seconds.
 * No component keeps animation state, so any frame can be paused, rewound or
 * tested by asking for it.
 */

export type { Lang, Text } from './language'

export interface CueInput {
  id: string
  /** How long the line stays on screen, in seconds. */
  seconds: number
  text: Text
}

export interface ChapterInput {
  title: Text
  cues: CueInput[]
}

export interface Cue extends CueInput {
  start: number
  end: number
}

export interface Chapter {
  title: Text
  start: number
  end: number
  cues: Cue[]
}

export interface Script {
  chapters: Chapter[]
  cues: Cue[]
  duration: number
  /** Start time of a cue. Scenes use this instead of hard-coded seconds. */
  at: (cueId: string) => number
}

export function buildScript(input: ChapterInput[]): Script {
  let clock = 0
  const chapters = input.map((chapter) => {
    const start = clock
    const cues = chapter.cues.map((cue) => {
      const from = clock
      clock += cue.seconds
      return { ...cue, start: from, end: clock }
    })
    return { title: chapter.title, start, end: clock, cues }
  })
  const cues = chapters.flatMap((chapter) => chapter.cues)
  const starts = new Map(cues.map((cue) => [cue.id, cue.start]))
  if (starts.size !== cues.length) throw new Error('Cue ids must be unique')

  return {
    chapters,
    cues,
    duration: clock,
    at(cueId) {
      const start = starts.get(cueId)
      if (start === undefined) throw new Error(`Unknown cue "${cueId}"`)
      return start
    },
  }
}

/** The last item that has started at `time`. */
export function activeAt<T extends { start: number }>(items: T[], time: number): T {
  const active = items.findLast((item) => item.start <= time) ?? items[0]
  if (!active) throw new Error('activeAt needs at least one item')
  return active
}

export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value))
export const mix = (from: number, to: number, amount: number) => from + (to - from) * amount
export const ease = (x: number) => x * x * (3 - 2 * x)

/** 0 before `start`, 1 after `start + seconds`, eased in between. */
export const ramp = (time: number, start: number, seconds = 0.6) =>
  ease(clamp((time - start) / seconds))

/** Visible between two moments, with a soft fade at both ends. */
export const between = (time: number, start: number, end: number, fade = 0.5) =>
  Math.min(ramp(time, start, fade), 1 - ramp(time, end - fade, fade))

export type Keyframe = readonly [time: number, value: number]

/** Follows keyframes in order. Holds the first and last values outside them. */
export function follow(frames: readonly Keyframe[], time: number, curve = (x: number) => x): number {
  const next = frames.findIndex(([at]) => at > time)
  if (next === -1) return frames.at(-1)?.[1] ?? 0
  const b = frames[next]!
  const a = frames[next - 1]
  if (!a) return b[1]
  return mix(a[1], b[1], curve((time - a[0]) / (b[0] - a[0])))
}

/** Short forms, so that a script file reads like a script. */
export const cue = (id: string, seconds: number, en: string, tr: string): CueInput => ({ id, seconds, text: { en, tr } })
export const chapter = (en: string, tr: string, cues: CueInput[]): ChapterInput => ({ title: { en, tr }, cues })

/** How visible something is that lives from one cue to another (or to the end). */
export const during = (script: Script, time: number, from: string, to?: string) =>
  between(time, script.at(from), to ? script.at(to) : script.duration + 1)

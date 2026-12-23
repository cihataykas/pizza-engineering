import { many, NOTES, type Effect } from '../../../sound/kit'
import { script } from './script'

const { at } = script

/** Three letters, their sum, and the hook. */
const sum = (cue: string, first: number, step: number, total: number, hook: number): Effect[] =>
  [first, first + step, first + 2 * step, total, hook].map((s, i) => ({ at: at(cue) + s, name: 'pop', pitch: NOTES[i] }))

/** Looking through 500 coats sounds like work. Finding the hook is one sound. The moments are those of Scene.tsx. */
export const sounds: Effect[] = [
  ...many('tick', 52, at('open') + 2.8, 4.6, 1.3),
  { at: at('idea') + 1.1, name: 'pop' },
  { at: at('idea') + 2.1, name: 'pop', pitch: 1.5 },
  ...sum('sum', 1.9, 0.8, 4.7, 5.5),
  { at: at('sum') + 7.2, name: 'clack' },
  ...sum('digit', 0.5, 0.35, 1.7, 4.1),
  { at: at('digit') + 6.8, name: 'clack' },
  ...sum('find', 1.1, 0.4, 2.9, 3.7),
  { at: at('find') + 4.5, name: 'ding' },
  { at: at('find') + 5.4, name: 'whoosh', loud: 0.7 },
  ...sum('crash', 1.5, 0.7, 3.5, 4.3),
  { at: at('crash') + 5.8, name: 'bop' },
  { at: at('share') + 1.8, name: 'clack' },
  { at: at('share') + 3.5, name: 'tick', loud: 2 },
  { at: at('share') + 4.4, name: 'ding' },
  ...[2, 3.4, 4.8].map((s, i): Effect => ({ at: at('name') + s + 0.1, name: 'pop', pitch: NOTES[i] })),
  ...many('key', 3, at('computer') + 1.2, 1.2),
  { at: at('computer') + 4.5, name: 'ding' },
  { at: at('grow') + 5.2, name: 'whoosh' },
  { at: at('grow') + 6.1, name: 'clack' },
  ...many('tick', 10, at('sorted') + 0.5, 1.2, 1.2),
  { at: at('sorted') + 2.4, name: 'bop' },
  ...many('tick', 10, at('sorted') + 3.5, 1.2, 1.2, (way) => 1 + way * 0.6),
  { at: at('sorted') + 4.8, name: 'ding' },
  { at: at('recap') + 2.3, name: 'pop' },
  { at: at('recap') + 3.4, name: 'whoosh', loud: 0.7 },
  { at: at('recap') + 4.3, name: 'ding' },
]

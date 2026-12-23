import { many, NOTES, type Effect } from '../../../sound/kit'
import { script } from './script'

const { at } = script

/** The ear hears the growth: one bell, ten pages, a thousand slices, and a roar. The moments are those of Scene.tsx. */
export const sounds: Effect[] = [
  { at: at('open') + 2.6, name: 'whoosh' },
  { at: at('bell') + 1.6, name: 'bell' },
  { at: at('bell') + 4, name: 'bell' },
  ...many('page', 10, at('book') + 2.9, 5),
  { at: at('book') + 7.5, name: 'ding' },
  ...many('pop', 10, at('slice') + 0.9, 1.8, 0.7, (way) => 1 + way * 0.5),
  ...many('tick', 40, at('slice') + 3, 2.2),
  ...many('pat', 45, at('shake') + 1, 3, 0.8, (way) => 0.9 + ((way * 45 * 7) % 5) * 0.06),
  { at: at('shake') + 5.6, name: 'swell' },
  { at: at('chart') + 1.3, name: 'climb' },
  ...NOTES.slice(0, 4).map((pitch, i): Effect => ({ at: at('name') + 1.1 + i * 0.4, name: 'pop', pitch })),
  ...[2.4, 4, 5.2, 6.4].map((s, i): Effect => ({ at: at('words') + s, name: 'pop', pitch: NOTES[i] })),
  ...many('tick', 28, at('sort') + 1.3, 5.4, 1.2),
  { at: at('seconds') + 2.6, name: 'whoosh' },
  { at: at('few') + 0.9, name: 'whoosh', pitch: 0.8 },
  { at: at('few') + 3.3, name: 'ding' },
]

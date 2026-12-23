import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const dijkstra: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'The shortest time to every house', tr: 'Her eve giden en kısa süre' }, source: code }],
}

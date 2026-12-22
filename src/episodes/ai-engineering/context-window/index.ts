import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const contextWindow: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'What goes on the counter?', tr: 'Tezgâha neler konacak?' }, source: code }],
}

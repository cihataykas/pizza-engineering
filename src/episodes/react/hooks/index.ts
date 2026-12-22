import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const hooks: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Two hooks, always in this order', tr: 'İki hook, hep bu sırada' }, source: code }],
}

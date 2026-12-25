import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const routingBgp: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'See every hop yourself', tr: 'Her adımı kendin gör' }, source: code }],
}

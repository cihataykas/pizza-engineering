import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const underseaCables: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'How long does light need?', tr: 'Işığa ne kadar süre lazım?' }, source: code }],
}

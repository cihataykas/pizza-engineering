import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const permissions: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Ask, and be ready for a no', tr: 'Sor, hayır cevabına da hazır ol' }, source: code }],
}

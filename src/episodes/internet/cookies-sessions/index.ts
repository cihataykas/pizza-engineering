import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const cookiesSessions: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Hand out the card', tr: 'Kartı ver' }, source: code }],
}

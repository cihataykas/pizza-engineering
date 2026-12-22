import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const navigationStack: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Put a card on top, take it off again', tr: 'Üste kart koy, sonra kaldır' }, source: code }],
}

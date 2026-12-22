import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const observable: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Only the money is read here', tr: 'Burada yalnızca para okunuyor' }, source: code }],
}

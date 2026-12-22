import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const liftingStateUp: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'The parent keeps the number', tr: 'Sayı parent’ta durur' }, source: code }],
}

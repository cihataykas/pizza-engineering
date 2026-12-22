import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const migrations: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'One card: how to do it, how to undo it', tr: 'Bir kart: nasıl yapılır, nasıl geri alınır' }, source: code }],
}

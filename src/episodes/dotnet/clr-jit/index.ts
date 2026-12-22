import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const clrJit: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'A method is translated when it is first used', tr: 'Bir metot ilk kullanıldığında çevrilir' }, source: code }],
}

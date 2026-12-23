import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const dynamicArray: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'A row that doubles its places when it is full', tr: 'Dolunca yerini ikiye katlayan bir sıra' }, source: code }],
}

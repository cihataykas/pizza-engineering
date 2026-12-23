import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const binarySearchTree: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Smaller left, larger right', tr: 'Küçük sola, büyük sağa' }, source: code }],
}

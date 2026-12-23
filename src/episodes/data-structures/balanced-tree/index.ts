import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const balancedTree: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'One rotation to the left', tr: 'Sola doğru bir rotation' }, source: code }],
}

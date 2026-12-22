import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const decisionTree: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Grow a tree from old orders', tr: 'Eski siparişlerden bir ağaç' }, source: code }],
}

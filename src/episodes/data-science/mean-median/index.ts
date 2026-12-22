import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const meanMedian: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Share out, or take the middle', tr: 'Eşit böl ya da ortadakini al' }, source: code }],
}

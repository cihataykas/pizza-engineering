import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const binarySearch: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Look in the middle, drop half', tr: 'Ortaya bak, yarısını at' }, source: code }],
}

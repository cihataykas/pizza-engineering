import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const greedy: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'The largest coin that fits', tr: 'Sığan en büyük para' }, source: code }],
}

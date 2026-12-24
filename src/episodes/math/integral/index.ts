import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const integral: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Many thin slices, added up', tr: 'Toplanan bir sürü ince dilim' }, source: code }],
}

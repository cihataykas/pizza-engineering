import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const bezierCurves: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'The middle of the middles', tr: 'Ortaların ortası' }, source: code }],
}

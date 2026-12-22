import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const backpressure: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Stop when the table is full', tr: 'Masa dolunca dur' }, source: code }],
}

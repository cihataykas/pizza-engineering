import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const retainCycle: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'One side holds weakly', tr: 'Bir taraf weak tutar' }, source: code }],
}

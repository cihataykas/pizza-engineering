import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const port: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Two programs, one door', tr: 'İki program, bir kapı' }, source: code }],
}

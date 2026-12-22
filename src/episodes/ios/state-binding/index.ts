import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const stateBinding: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'One value, and a line to it', tr: 'Bir değer, bir de ona giden hat' }, source: code }],
}

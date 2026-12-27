import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const generators: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'One number at a time', tr: 'Her seferinde bir numara' }, source: code }],
}

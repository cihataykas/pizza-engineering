import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const event: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Give the button a function', tr: 'Düğmeye bir fonksiyon ver' }, source: code }],
}

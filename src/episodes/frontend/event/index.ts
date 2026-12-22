import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const event: Episode = {
  script,
  Scene,
  code: [{ title: { en: 'Give the button a function', tr: 'Düğmeye bir fonksiyon ver' }, source: code }],
}

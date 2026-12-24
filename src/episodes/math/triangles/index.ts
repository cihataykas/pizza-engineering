import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const triangles: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'The area of any shape with straight sides', tr: 'Düz kenarlı her şeklin alanı' }, source: code }],
}

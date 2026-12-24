import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const matrix: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'One table turns every corner', tr: 'Tek tablo her köşeyi çevirir' }, source: code }],
}

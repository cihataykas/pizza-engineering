import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const sineCosine: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Eight dots in a loading circle', tr: 'Yükleniyor çemberinde sekiz nokta' }, source: code }],
}

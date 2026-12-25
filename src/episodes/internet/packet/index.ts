import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const packet: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Cut something into packets', tr: 'Bir şeyi paketlere böl' }, source: code }],
}

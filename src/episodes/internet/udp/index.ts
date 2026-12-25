import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const udp: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Just send it', tr: 'Yalnızca gönder' }, source: code }],
}

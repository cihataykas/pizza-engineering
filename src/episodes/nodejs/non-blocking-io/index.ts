import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const nonBlockingIo: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Start reading, and go on', tr: 'Okumayı başlat, yoluna devam et' }, source: code }],
}

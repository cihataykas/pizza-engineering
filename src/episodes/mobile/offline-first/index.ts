import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const offlineFirst: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Save here first, send later', tr: 'Önce buraya yaz, sonra gönder' }, source: code }],
}

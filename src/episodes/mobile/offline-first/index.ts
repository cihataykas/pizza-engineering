import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const offlineFirst: Episode = {
  script,
  Scene,
  code: [{ title: { en: 'Save here first, send later', tr: 'Önce buraya yaz, sonra gönder' }, source: code }],
}

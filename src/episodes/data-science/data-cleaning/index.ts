import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const dataCleaning: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Clean the slips, keep the originals', tr: 'Fişleri temizle, asıllarını sakla' }, source: code }],
}

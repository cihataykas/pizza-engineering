import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const rag: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Look it up, then answer', tr: 'Önce bak, sonra cevapla' }, source: code }],
}

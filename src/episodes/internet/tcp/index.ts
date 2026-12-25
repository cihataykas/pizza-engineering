import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const tcp: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Say hello and send', tr: 'Selam ver ve gönder' }, source: code }],
}

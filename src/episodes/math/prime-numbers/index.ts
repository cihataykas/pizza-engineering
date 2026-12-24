import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const primeNumbers: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Is it a prime? And which one is hidden inside?', tr: 'Bu sayı asal mı? İçinde hangisi saklı?' }, source: code }],
}

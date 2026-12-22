import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const swiftData: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'A card that stays', tr: 'Kalıcı bir kart' }, source: code }],
}

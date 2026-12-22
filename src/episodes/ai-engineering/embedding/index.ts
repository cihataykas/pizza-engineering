import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const embedding: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Find the nearest meaning', tr: 'En yakın anlamı bul' }, source: code }],
}

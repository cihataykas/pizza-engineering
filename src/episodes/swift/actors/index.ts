import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const actors: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'A till that guards its own number', tr: 'Kendi sayısını koruyan kasa' }, source: code }],
}

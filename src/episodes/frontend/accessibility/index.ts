import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const accessibility: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Use the right element', tr: 'Doğru elementi kullan' }, source: code }],
}

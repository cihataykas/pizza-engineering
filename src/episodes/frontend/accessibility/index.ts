import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const accessibility: Episode = {
  script,
  Scene,
  code: [{ title: { en: 'Use the right element', tr: 'Doğru elementi kullan' }, source: code }],
}

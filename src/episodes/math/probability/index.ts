import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const probability: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Two ovens and ten services', tr: 'İki fırın ve on servis' }, source: code }],
}

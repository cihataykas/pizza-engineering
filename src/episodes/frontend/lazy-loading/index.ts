import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const lazyLoading: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Load it when it is first shown', tr: 'İlk gösterildiğinde yükle' }, source: code }],
}

import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const lazyLoading: Episode = {
  script,
  Scene,
  code: [{ title: { en: 'Load it when it is first shown', tr: 'İlk gösterildiğinde yükle' }, source: code }],
}

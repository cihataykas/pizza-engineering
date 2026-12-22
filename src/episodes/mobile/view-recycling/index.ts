import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const viewRecycling: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'A list that reuses its plates', tr: 'Tabaklarını yeniden kullanan liste' }, source: code }],
}

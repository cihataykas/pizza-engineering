import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const infiniteLoading: Episode = {
  script,
  Scene,
  code: [{ title: { en: 'Load more near the end', tr: 'Sona yaklaşınca devamını yükle' }, source: code }],
}

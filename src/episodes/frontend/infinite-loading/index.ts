import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const infiniteLoading: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Load more near the end', tr: 'Sona yaklaşınca devamını yükle' }, source: code }],
}

import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const bundlers: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Almost nothing to set up', tr: 'Neredeyse hiç ayar yok' }, source: code }],
}

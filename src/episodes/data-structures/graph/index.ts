import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const graph: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'The streets between the houses', tr: 'Evler arasındaki sokaklar' }, source: code }],
}

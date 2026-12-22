import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const virtualDom: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Same place, another kind', tr: 'Aynı yer, başka tür' }, source: code }],
}

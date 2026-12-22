import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const virtualScrolling: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Draw only what is visible', tr: 'Yalnızca görüneni çiz' }, source: code }],
}

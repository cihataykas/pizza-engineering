import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const debugging: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Let Git halve the suspects for you', tr: 'Şüphelileri Git senin için yarıya indirsin' }, source: code }],
}

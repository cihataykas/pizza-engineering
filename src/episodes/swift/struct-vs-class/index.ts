import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const structVsClass: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'A copy, and one shared thing', tr: 'Bir kopya ve ortak tek bir şey' }, source: code }],
}

import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const abTesting: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'A coin decides, then we count', tr: 'Yazı tura karar verir, sonra sayarız' }, source: code }],
}

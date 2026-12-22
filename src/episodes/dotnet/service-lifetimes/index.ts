import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const serviceLifetimes: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Three words that say how long', tr: 'Ne kadar kalacağını söyleyen üç sözcük' }, source: code }],
}

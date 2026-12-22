import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const flow: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Three values, one after the other', tr: 'Arka arkaya gelen üç değer' }, source: code }],
}

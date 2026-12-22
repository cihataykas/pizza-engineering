import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const context: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Say it once, read it anywhere below', tr: 'Bir kez söyle, altta her yerde oku' }, source: code }],
}

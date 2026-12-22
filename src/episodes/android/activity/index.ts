import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const activity: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'What to do when the screen opens and leaves', tr: 'Ekran açılınca ve gidince ne yapılır?' }, source: code }],
}

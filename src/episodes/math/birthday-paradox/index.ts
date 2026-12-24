import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const birthdayParadox: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'How likely is a double?', tr: 'Aynısının çıkma olasılığı' }, source: code }],
}

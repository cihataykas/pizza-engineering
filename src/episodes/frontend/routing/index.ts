import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const routing: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Which address shows what', tr: 'Hangi adres neyi gösterir' }, source: code }],
}

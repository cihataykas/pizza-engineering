import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const toolUse: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'The model asks, the program decides', tr: 'Model ister, program karar verir' }, source: code }],
}

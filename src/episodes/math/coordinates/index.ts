import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const coordinates: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Is the button under the finger?', tr: 'Buton parmağın altında mı?' }, source: code }],
}

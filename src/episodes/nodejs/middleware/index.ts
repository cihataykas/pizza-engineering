import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const middleware: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Two helpers, then the kitchen', tr: 'İki yardımcı, sonra mutfak' }, source: code }],
}

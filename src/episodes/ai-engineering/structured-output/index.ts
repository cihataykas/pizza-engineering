import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const structuredOutput: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'A form, and a check of the values', tr: 'Bir form ve değerlerin kontrolü' }, source: code }],
}

import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const arrowFunctions: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Who is this?', tr: 'this kim?' }, source: code }],
}

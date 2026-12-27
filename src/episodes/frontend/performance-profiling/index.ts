import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const performanceProfiling: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'How long did it take?', tr: 'Ne kadar sürdü?' }, source: code }],
}

import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const cdn: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'How long may a copy stay?', tr: 'Kopya ne kadar kalabilir?' }, source: code }],
}

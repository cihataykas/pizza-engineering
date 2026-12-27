import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const memoryLeaks: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Untie what you tied', tr: 'Bağladığın ipi çöz' }, source: code }],
}

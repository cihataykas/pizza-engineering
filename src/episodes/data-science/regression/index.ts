import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const regression: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'The line with the smallest misses', tr: 'En az şaşan çizgi' }, source: code }],
}

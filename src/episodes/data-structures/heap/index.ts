import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const heap: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'A new slip climbs to its place', tr: 'Yeni fiş yerine tırmanır' }, source: code }],
}

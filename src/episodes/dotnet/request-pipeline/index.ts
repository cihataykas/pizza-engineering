import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const requestPipeline: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Two doors, then the kitchen', tr: 'İki kapı, sonra mutfak' }, source: code }],
}

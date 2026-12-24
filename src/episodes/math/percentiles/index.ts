import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const percentiles: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Sort, then look at one place', tr: 'Sırala, sonra tek bir yere bak' }, source: code }],
}

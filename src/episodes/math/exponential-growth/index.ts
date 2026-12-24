import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const exponentialGrowth: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Doubling, and waiting 1, 2, 4, 8 seconds', tr: 'İkiye katlamak ve 1, 2, 4, 8 saniye beklemek' }, source: code }],
}

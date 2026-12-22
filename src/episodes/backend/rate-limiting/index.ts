import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const rateLimiting: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Fill the bowl, then take a token', tr: 'Kâseyi doldur, sonra bir jeton al' }, source: code }],
}

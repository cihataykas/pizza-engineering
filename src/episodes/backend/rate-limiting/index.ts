import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const rateLimiting: Episode = {
  script,
  Scene,
  code: [{ title: { en: 'Fill the bowl, then take a token', tr: 'Kâseyi doldur, sonra bir jeton al' }, source: code }],
}

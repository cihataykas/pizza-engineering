import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const ipAddress: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Which network does it belong to?', tr: 'Hangi ağa ait?' }, source: code }],
}

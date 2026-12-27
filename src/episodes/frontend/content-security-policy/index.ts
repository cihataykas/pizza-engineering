import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const contentSecurityPolicy: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'The list at the door', tr: 'Kapıdaki liste' }, source: code }],
}

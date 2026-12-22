import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const cluster: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'One main process, many waiters', tr: 'Bir ana process, çok garson' }, source: code }],
}

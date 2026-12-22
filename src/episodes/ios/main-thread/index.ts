import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const mainThread: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Go away, work, come back', tr: 'Git, çalış, geri dön' }, source: code }],
}

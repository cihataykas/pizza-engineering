import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const websocket: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Open a line and keep it', tr: 'Hattı aç ve açık tut' }, source: code }],
}

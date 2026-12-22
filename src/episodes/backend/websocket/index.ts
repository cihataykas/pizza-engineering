import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const websocket: Episode = {
  script,
  Scene,
  code: [{ title: { en: 'Open a line and keep it', tr: 'Hattı aç ve açık tut' }, source: code }],
}

import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const blockingEventLoop: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Long work, with room for others', tr: 'Uzun iş, araya başkaları da girsin' }, source: code }],
}

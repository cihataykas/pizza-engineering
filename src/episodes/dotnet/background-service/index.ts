import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const backgroundService: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Look every minute, stop when asked', tr: 'Her dakika bak, istenince dur' }, source: code }],
}

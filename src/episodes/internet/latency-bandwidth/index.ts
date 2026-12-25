import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const latencyBandwidth: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Which one makes you wait?', tr: 'Seni hangisi bekletiyor?' }, source: code }],
}

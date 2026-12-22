import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const nativeCrossPlatform: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'One kitchen, two sets of tires', tr: 'Tek mutfak, iki lastik takımı' }, source: code }],
}

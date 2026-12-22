import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const nativeCrossPlatform: Episode = {
  script,
  Scene,
  code: [{ title: { en: 'One kitchen, two sets of tires', tr: 'Tek mutfak, iki lastik takımı' }, source: code }],
}

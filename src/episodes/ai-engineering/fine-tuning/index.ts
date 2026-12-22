import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const fineTuning: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Two of the 200 examples', tr: '200 örnekten ikisi' }, source: code }],
}

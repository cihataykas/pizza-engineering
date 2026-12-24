import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const fourierTransform: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'How much of one tone is in the wave?', tr: 'Dalgada bir tondan ne kadar var?' }, source: code }],
}

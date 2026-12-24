import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const littlesLaw: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Little’s law, in both directions', tr: 'Little’s law, iki yönde' }, source: code }],
}

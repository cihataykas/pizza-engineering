import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const couplingCohesion: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Each file knows one thing', tr: 'Her dosya tek bir şey bilir' }, source: code }],
}

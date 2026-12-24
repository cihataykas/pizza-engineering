import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const derivative: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'The slope, measured over a tiny step', tr: 'Minicik bir adımda ölçülen eğim' }, source: code }],
}

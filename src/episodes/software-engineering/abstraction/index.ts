import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const abstraction: Episode = {
  script,
  Scene,
  code: [{ title: { en: 'One knob, two kinds of oven', tr: 'Tek düğme, iki çeşit fırın' }, source: code }],
}

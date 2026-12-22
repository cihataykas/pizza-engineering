import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const hashMap: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'From a name to a hook', tr: 'İsimden askı numarasına' }, source: code }],
}

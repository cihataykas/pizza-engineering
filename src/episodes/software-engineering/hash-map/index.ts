import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const hashMap: Episode = {
  script,
  Scene,
  code: [{ title: { en: 'From a name to a hook', tr: 'İsimden askı numarasına' }, source: code }],
}

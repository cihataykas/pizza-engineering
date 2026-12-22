import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const autoscaling: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Between 1 and 5 servers', tr: '1 ile 5 sunucu arası' }, source: code }],
}

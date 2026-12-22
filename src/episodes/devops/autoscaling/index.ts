import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const autoscaling: Episode = {
  script,
  Scene,
  code: [{ title: { en: 'Between 1 and 5 servers', tr: '1 ile 5 sunucu arası' }, source: code }],
}

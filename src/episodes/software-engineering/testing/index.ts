import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const testing: Episode = {
  script,
  Scene,
  code: [{ title: { en: 'One small unit test', tr: 'Küçük bir unit test' }, source: code }],
}

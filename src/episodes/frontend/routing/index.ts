import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const routing: Episode = {
  script,
  Scene,
  code: [{ title: { en: 'Which address shows what', tr: 'Hangi adres neyi gösterir' }, source: code }],
}

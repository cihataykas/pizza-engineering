import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const microservices: Episode = {
  script,
  Scene,
  code: [{ title: { en: 'A call with a time limit', tr: 'Süre sınırı olan bir çağrı' }, source: code }],
}

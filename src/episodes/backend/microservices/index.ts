import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const microservices: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'A call with a time limit', tr: 'Süre sınırı olan bir çağrı' }, source: code }],
}

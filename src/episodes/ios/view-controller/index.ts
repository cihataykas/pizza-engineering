import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const viewController: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Light the candles, blow them out', tr: 'Mumları yak, sonra söndür' }, source: code }],
}

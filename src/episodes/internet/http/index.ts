import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const http: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'The two slips, word for word', tr: 'İki fiş, kelimesi kelimesine' }, source: code }],
}

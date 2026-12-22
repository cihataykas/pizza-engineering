import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const token: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Count the tokens in a text', tr: 'Metindeki token sayısını bul' }, source: code }],
}

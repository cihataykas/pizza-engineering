import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const linq: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'The question, almost word for word', tr: 'Soru, neredeyse kelimesi kelimesine' }, source: code }],
}

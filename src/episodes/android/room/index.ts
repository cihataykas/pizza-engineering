import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const room: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'A table and its questions', tr: 'Bir tablo ve soruları' }, source: code }],
}

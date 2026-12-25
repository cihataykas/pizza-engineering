import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const urlToPage: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Watch the steps with curl', tr: 'Adımları curl ile izle' }, source: code }],
}

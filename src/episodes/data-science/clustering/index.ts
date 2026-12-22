import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const clustering: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Three groups without answers', tr: 'Cevapsız üç grup' }, source: code }],
}

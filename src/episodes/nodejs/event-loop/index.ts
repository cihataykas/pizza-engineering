import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const eventLoop: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'What comes first?', tr: 'Hangisi önce gelir?' }, source: code }],
}

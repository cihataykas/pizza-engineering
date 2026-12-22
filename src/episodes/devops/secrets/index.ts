import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const secrets: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Ask for it by name', tr: 'Adıyla iste' }, source: code }],
}

import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const cache: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: "Look in the cache first", tr: "Önce cache’e bak" }, source: code }],
}

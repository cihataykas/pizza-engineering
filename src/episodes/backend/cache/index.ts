import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const cache: Episode = {
  script,
  Scene,
  code: [{ title: { en: "Look in the cache first", tr: "Önce cache’e bak" }, source: code }],
}

import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const state: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: "One number, many places", tr: "Tek sayı, birçok yer" }, source: code }],
}

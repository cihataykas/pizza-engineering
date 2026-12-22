import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const database: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: "Asking for an order", tr: "Bir siparişi sormak" }, source: code }],
}

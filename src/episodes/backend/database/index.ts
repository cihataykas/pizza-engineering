import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const database: Episode = {
  script,
  Scene,
  code: [{ title: { en: "Asking for an order", tr: "Bir siparişi sormak" }, source: code }],
}

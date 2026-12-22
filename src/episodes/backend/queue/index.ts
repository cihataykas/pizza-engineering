import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const queue: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: "Hang a ticket, take a ticket", tr: "Fişi as, fişi al" }, source: code }],
}

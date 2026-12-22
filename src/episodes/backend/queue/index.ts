import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const queue: Episode = {
  script,
  Scene,
  code: [{ title: { en: "Hang a ticket, take a ticket", tr: "Fişi as, fişi al" }, source: code }],
}

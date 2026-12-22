import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const api: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: "Ordering a pizza", tr: "Pizza siparişi vermek" }, source: code }],
}

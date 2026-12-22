import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const api: Episode = {
  script,
  Scene,
  code: [{ title: { en: "Ordering a pizza", tr: "Pizza siparişi vermek" }, source: code }],
}

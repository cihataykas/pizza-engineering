import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const raceCondition: Episode = {
  script,
  Scene,
  code: [{ title: { en: "Two steps, then one", tr: "Önce iki adım, sonra tek" }, source: code }],
}

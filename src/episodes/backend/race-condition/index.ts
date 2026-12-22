import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const raceCondition: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: "Two steps, then one", tr: "Önce iki adım, sonra tek" }, source: code }],
}

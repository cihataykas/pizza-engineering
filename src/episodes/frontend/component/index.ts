import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const component: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: "One card, used twice", tr: "Bir kart, iki kullanım" }, source: code }],
}

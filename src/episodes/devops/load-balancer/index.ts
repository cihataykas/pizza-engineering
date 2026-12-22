import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const loadBalancer: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: "Three servers, one door", tr: "Üç sunucu, tek kapı" }, source: code }],
}

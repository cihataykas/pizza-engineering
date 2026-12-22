import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const loadBalancer: Episode = {
  script,
  Scene,
  code: [{ title: { en: "Three servers, one door", tr: "Üç sunucu, tek kapı" }, source: code }],
}

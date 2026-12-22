import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const monitoring: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: "When to ring the bell", tr: "Alarm ne zaman çalsın" }, source: code }],
}

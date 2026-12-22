import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const monitoring: Episode = {
  script,
  Scene,
  code: [{ title: { en: "When to ring the bell", tr: "Alarm ne zaman çalsın" }, source: code }],
}

import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const rendering: Episode = {
  script,
  Scene,
  code: [{ title: { en: "A list with name tags", tr: "İsim etiketli bir liste" }, source: code }],
}

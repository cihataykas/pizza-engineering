import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const rendering: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: "A list with name tags", tr: "İsim etiketli bir liste" }, source: code }],
}

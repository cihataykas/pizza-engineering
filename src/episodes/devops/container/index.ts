import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const container: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: "What goes in the box", tr: "Kutuya ne konur" }, source: code }],
}

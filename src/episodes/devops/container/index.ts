import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const container: Episode = {
  script,
  Scene,
  code: [{ title: { en: "What goes in the box", tr: "Kutuya ne konur" }, source: code }],
}

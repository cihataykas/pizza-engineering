import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const asyncData: Episode = {
  script,
  Scene,
  code: [{ title: { en: "Three cases, three screens", tr: "Üç durum, üç ekran" }, source: code }],
}

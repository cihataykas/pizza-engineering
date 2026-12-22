import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const asyncData: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: "Three cases, three screens", tr: "Üç durum, üç ekran" }, source: code }],
}

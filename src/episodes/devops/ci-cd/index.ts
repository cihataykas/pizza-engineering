import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const ciCd: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: "The belt, step by step", tr: "Adım adım bant" }, source: code }],
}

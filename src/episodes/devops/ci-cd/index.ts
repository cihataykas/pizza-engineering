import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const ciCd: Episode = {
  script,
  Scene,
  code: [{ title: { en: "The belt, step by step", tr: "Adım adım bant" }, source: code }],
}

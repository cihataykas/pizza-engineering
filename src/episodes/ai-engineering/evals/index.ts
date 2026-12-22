import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const evals: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'The same orders for every recipe', tr: 'Her tarife aynı siparişler' }, source: code }],
}

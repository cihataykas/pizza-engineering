import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const autoLayout: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'One step from every wall', tr: 'Her duvardan bir adım' }, source: code }],
}

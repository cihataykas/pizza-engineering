import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const linearFunction: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'One start, one step', tr: 'Bir başlangıç, bir adım' }, source: code }],
}

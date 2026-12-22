import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const llm: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'One word at a time', tr: 'Her seferinde bir kelime' }, source: code }],
}

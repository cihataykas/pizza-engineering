import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const agent: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'The loop, with a limit and a person', tr: 'Döngü, sınır ve insan onayı' }, source: code }],
}

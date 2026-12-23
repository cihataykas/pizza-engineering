import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const tree: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'A menu that is a tree', tr: 'Tree olarak bir menü' }, source: code }],
}

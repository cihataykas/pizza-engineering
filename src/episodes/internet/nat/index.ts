import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const nat: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'A line in the notebook, by hand', tr: 'Deftere elle yazılan satır' }, source: code }],
}

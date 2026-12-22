import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const configurationChange: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'One value is lost, one is saved', tr: 'Biri kaybolur, biri saklanır' }, source: code }],
}

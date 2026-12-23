import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const bfs: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'The fewest streets to a house', tr: 'Bir eve giden en az sokak' }, source: code }],
}

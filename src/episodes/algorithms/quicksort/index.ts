import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const quicksort: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Smaller left, larger right, again on each side', tr: 'Küçükler sola, büyükler sağa, sonra iki tarafta yine' }, source: code }],
}

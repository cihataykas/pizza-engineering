import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const set: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'A shopping list without doubles', tr: 'Tekrarı olmayan bir alışveriş listesi' }, source: code }],
}

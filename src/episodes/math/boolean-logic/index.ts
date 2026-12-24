import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const booleanLogic: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Pizzas behind the gates', tr: 'Kapılardan geçen pizzalar' }, source: code }],
}

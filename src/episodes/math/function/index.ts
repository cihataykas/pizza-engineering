import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const functionConcept: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'One that is pure, and one that is not', tr: 'Biri pure, öbürü değil' }, source: code }],
}

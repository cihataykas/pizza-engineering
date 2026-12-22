import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const enumsPatternMatching: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Four states, and a plan for each', tr: 'Dört hâl ve her biri için bir plan' }, source: code }],
}

import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const logarithm: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Count the rounds', tr: 'Turları say' }, source: code }],
}

import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const bayes: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Two clues, one after the other', tr: 'Art arda iki ipucu' }, source: code }],
}

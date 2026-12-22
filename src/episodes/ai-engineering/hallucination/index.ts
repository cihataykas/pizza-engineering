import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const hallucination: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Answer from the page, or say so', tr: 'Sayfadan cevap ver, yoksa söyle' }, source: code }],
}

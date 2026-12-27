import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const errorTypes: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Four errors, and one of our own', tr: 'Dört hata, bir de bizimki' }, source: code }],
}

import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const combinatorics: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Multiply the choices', tr: 'Seçimleri çarp' }, source: code }],
}

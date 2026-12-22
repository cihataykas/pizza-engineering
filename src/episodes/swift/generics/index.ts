import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const generics: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'One box for every type, with one limit', tr: 'Her tipe tek kutu ve bir sınır' }, source: code }],
}

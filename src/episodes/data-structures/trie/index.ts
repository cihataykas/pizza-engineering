import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const trie: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Names that share their first letters', tr: 'İlk harflerini paylaşan isimler' }, source: code }],
}

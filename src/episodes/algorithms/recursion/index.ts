import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const recursion: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Count the files, folder by folder', tr: 'Dosyaları klasör klasör say' }, source: code }],
}

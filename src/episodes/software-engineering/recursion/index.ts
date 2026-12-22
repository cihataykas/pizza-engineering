import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const recursion: Episode = {
  script,
  Scene,
  code: [{ title: { en: 'Count the files, folder by folder', tr: 'Dosyaları klasör klasör say' }, source: code }],
}

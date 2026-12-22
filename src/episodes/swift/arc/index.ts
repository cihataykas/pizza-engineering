import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const arc: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Two names, one room', tr: 'İki isim, tek oda' }, source: code }],
}

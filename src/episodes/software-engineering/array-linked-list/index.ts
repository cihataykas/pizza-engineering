import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const arrayLinkedList: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'The same jar, two ways', tr: 'Aynı kavanoz, iki yol' }, source: code }],
}

import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const arrayLinkedList: Episode = {
  script,
  Scene,
  code: [{ title: { en: 'The same jar, two ways', tr: 'Aynı kavanoz, iki yol' }, source: code }],
}

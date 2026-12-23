import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const mergeSort: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Split, sort both halves, join them', tr: 'Böl, iki yarıyı sırala, birleştir' }, source: code }],
}

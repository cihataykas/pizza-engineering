import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const transaction: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Three steps that count as one', tr: 'Tek adım sayılan üç adım' }, source: code }],
}

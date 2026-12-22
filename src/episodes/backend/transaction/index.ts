import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const transaction: Episode = {
  script,
  Scene,
  code: [{ title: { en: 'Three steps that count as one', tr: 'Tek adım sayılan üç adım' }, source: code }],
}

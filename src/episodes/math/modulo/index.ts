import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const modulo: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Round and round, also below zero', tr: 'Dön dolaş, sıfırın altında da' }, source: code }],
}

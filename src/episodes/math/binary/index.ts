import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const binary: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Thirteen in binary, and three permissions in one number', tr: '13 sayısı binary olarak ve tek sayıda üç izin' }, source: code }],
}

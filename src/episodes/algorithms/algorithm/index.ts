import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const algorithm: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Find the biggest number', tr: 'En büyük sayıyı bul' }, source: code }],
}

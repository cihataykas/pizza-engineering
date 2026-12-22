import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const algorithm: Episode = {
  script,
  Scene,
  code: [{ title: { en: 'Find the biggest number', tr: 'En büyük sayıyı bul' }, source: code }],
}

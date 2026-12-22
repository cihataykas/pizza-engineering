import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const backup: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Every night at 3', tr: 'Her gece saat 3’te' }, source: code }],
}

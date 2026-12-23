import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const slidingWindow: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'One comes in, one goes out', tr: 'Biri girer, biri çıkar' }, source: code }],
}

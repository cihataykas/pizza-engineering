import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const workerThreads: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'The sum is made in the back room', tr: 'Toplama arka odada yapılıyor' }, source: code }],
}

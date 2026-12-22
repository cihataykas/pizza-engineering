import type { Episode } from '../../types'
import { Scene } from './Scene'
import { concurrentCode, sequentialCode } from './code'
import { script } from './script'
import { words } from './words'

export const concurrency: Episode = {
  script,
  Scene,
  words,
  code: [
    { title: { en: 'One at a time', tr: 'Sırayla' }, source: sequentialCode },
    { title: { en: 'Concurrent', tr: 'Concurrent' }, source: concurrentCode },
  ],
}

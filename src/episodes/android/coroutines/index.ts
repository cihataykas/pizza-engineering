import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const coroutines: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Two jobs that wait without holding a thread', tr: 'Beklerken thread tutmayan iki iş' }, source: code }],
}

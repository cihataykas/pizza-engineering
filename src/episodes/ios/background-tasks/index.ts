import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const backgroundTasks: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Please wake me later', tr: 'Beni sonra uyandır' }, source: code }],
}

import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const asyncAwaitTasks: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Three jobs, one tray', tr: 'Üç iş, tek tepsi' }, source: code }],
}

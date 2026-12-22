import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const cdn: Episode = {
  script,
  Scene,
  code: [{ title: { en: 'How long may a copy stay?', tr: 'Kopya ne kadar kalabilir?' }, source: code }],
}

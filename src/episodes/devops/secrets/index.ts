import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const secrets: Episode = {
  script,
  Scene,
  code: [{ title: { en: 'Ask for it by name', tr: 'Adıyla iste' }, source: code }],
}

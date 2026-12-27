import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const xss: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Text stays text', tr: 'Yazı, yazı olarak kalır' }, source: code }],
}

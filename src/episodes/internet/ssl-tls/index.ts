import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const sslTls: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'What did the two sides agree on?', tr: 'İki taraf neyde anlaştı?' }, source: code }],
}

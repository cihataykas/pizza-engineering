import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const idempotency: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Have I seen this key before?', tr: 'Bu anahtarı daha önce gördüm mü?' }, source: code }],
}

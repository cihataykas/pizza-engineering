import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const idempotency: Episode = {
  script,
  Scene,
  code: [{ title: { en: 'Have I seen this key before?', tr: 'Bu anahtarı daha önce gördüm mü?' }, source: code }],
}

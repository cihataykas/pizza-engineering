import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const http2Http3: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Switch both on in nginx', tr: 'nginx’te ikisini de aç' }, source: code }],
}

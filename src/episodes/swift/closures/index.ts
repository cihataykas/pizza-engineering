import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const closures: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'A job for later that remembers the table', tr: 'Masayı hatırlayan, sonraya bırakılmış iş' }, source: code }],
}

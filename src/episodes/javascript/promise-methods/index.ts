import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const promiseMethods: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Four ways to wait', tr: 'Beklemenin dört yolu' }, source: code }],
}

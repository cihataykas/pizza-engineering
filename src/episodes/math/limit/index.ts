import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const limit: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Close enough to the square root of 2', tr: '2’nin kareköküne yeterince yakın' }, source: code }],
}

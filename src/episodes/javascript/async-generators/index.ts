import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const asyncGenerators: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Page after page, only as many as you need', tr: 'Sayfa sayfa, yalnızca gerektiği kadar' }, source: code }],
}

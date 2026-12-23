import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const twoPointers: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Two prices that make the target', tr: 'Toplamı hedefi veren iki fiyat' }, source: code }],
}

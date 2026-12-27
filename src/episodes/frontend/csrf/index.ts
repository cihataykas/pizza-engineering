import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const csrf: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Is this order from our own page?', tr: 'Bu sipariş bizim sayfadan mı?' }, source: code }],
}

import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const jetpackCompose: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'A new order, and only one plate runs again', tr: 'Sipariş değişir, tek bir tabak yeniden çalışır' }, source: code }],
}

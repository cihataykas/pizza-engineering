import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const stackQueue: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'One list, two ways out', tr: 'Tek liste, iki çıkış yolu' }, source: code }],
}

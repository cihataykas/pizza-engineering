import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const dns: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'The record behind the name', tr: 'Adın arkasındaki kayıt' }, source: code }],
}

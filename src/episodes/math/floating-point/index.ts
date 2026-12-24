import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const floatingPoint: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Nearly equal, and money in cents', tr: 'Neredeyse eşit ve kuruşla sayılan para' }, source: code }],
}

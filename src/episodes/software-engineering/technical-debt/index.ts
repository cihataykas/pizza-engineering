import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const technicalDebt: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'A shortcut that says when it will be paid back', tr: 'Ne zaman ödeneceği yazılmış bir kestirme' }, source: code }],
}

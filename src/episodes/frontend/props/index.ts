import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const props: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Values go in from outside', tr: 'Değerler dışarıdan gelir' }, source: code }],
}

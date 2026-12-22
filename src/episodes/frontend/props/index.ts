import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const props: Episode = {
  script,
  Scene,
  code: [{ title: { en: 'Values go in from outside', tr: 'Değerler dışarıdan gelir' }, source: code }],
}

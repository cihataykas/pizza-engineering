import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const memoization: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Only again when the props change', tr: 'Yalnızca props değişince yeniden' }, source: code }],
}

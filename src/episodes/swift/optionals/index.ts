import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const optionals: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Look first, or have a spare', tr: 'Önce bak ya da yedeğin olsun' }, source: code }],
}

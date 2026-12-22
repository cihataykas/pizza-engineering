import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const intent: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'One with a name, one without', tr: 'Biri adlı, biri adsız' }, source: code }],
}

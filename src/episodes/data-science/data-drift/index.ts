import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const dataDrift: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Watch the misses, then swap with care', tr: 'Yanılmaları izle, dikkatle değiştir' }, source: code }],
}

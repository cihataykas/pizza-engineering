import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const promptEngineering: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'A clear order, tested on several guests', tr: 'Net bir sipariş ve birkaç müşteriyle deneme' }, source: code }],
}

import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const serverComponents: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Made in the kitchen, with one live part', tr: 'Mutfakta hazırlanır, bir parçası canlıdır' }, source: code }],
}

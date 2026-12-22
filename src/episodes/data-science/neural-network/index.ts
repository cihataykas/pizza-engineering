import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const neuralNetwork: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'The same tiny network in PyTorch', tr: 'Aynı küçük network, PyTorch ile' }, source: code }],
}
